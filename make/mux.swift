// frames (0000.png ...) + sound.wav in a folder -> one H.264/AAC mp4 at 30 frames a second
import AVFoundation
import AppKit

let folder = CommandLine.arguments[1], target = URL(fileURLWithPath: CommandLine.arguments[2])
let frames = try FileManager.default.contentsOfDirectory(atPath: folder).filter { $0.hasSuffix(".png") }.sorted()
let W = 1920, H = 1080
try? FileManager.default.removeItem(at: target)
let writer = try AVAssetWriter(outputURL: target, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let bt709: [String: Any] = [AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2, AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2, AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2]
// nearly every frame is a hard cut, so the picture needs a generous data rate
let video = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H, AVVideoColorPropertiesKey: bt709,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 16_000_000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoExpectedSourceFrameRateKey: 30]])
let pixels = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: video, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H])
let wav = AVURLAsset(url: URL(fileURLWithPath: folder + "/sound.wav")), track = try await wav.loadTracks(withMediaType: .audio)[0]
let reader = try AVAssetReader(asset: wav), source = AVAssetReaderTrackOutput(track: track, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM])
reader.add(source); reader.startReading()
let audio = AVAssetWriterInput(mediaType: .audio, outputSettings: [AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: 48000, AVNumberOfChannelsKey: 2, AVEncoderBitRateKey: 192_000])
writer.add(video); writer.add(audio)
guard writer.startWriting() else { fatalError("\(writer.error!)") }
writer.startSession(atSourceTime: .zero)
let space = CGColorSpace(name: CGColorSpace.sRGB)!
var i = 0, soundDone = false
while i < frames.count || !soundDone {
  var idle = true
  if i < frames.count, video.isReadyForMoreMediaData {
    idle = false
    let image = NSBitmapImageRep(data: try Data(contentsOf: URL(fileURLWithPath: folder + "/" + frames[i])))!.cgImage!
    var made: CVPixelBuffer?; CVPixelBufferPoolCreatePixelBuffer(nil, pixels.pixelBufferPool!, &made); let b = made!
    CVPixelBufferLockBaseAddress(b, [])
    CGContext(data: CVPixelBufferGetBaseAddress(b), width: W, height: H, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(b), space: space, bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!.draw(image, in: CGRect(x: 0, y: 0, width: W, height: H))
    CVPixelBufferUnlockBaseAddress(b, [])
    guard pixels.append(b, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: 30)) else { fatalError("\(writer.error!)") }
    i += 1; if i == frames.count { video.markAsFinished() }
  }
  if !soundDone, audio.isReadyForMoreMediaData {
    idle = false
    if let s = source.copyNextSampleBuffer() { audio.append(s) } else { audio.markAsFinished(); soundDone = true }
  }
  if idle { usleep(2000) }
}
await writer.finishWriting()
guard writer.status == .completed else { fatalError("\(writer.error!)") }
print("\(frames.count) frames -> \(target.path)")
