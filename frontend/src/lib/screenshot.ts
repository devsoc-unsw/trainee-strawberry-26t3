// Grabs the current frame of a screen-share stream as a JPEG.
export const captureScreenshot = async (stream: MediaStream): Promise<Blob> => {
  const video = document.createElement("video")
  video.srcObject = stream
  video.muted = true
  await video.play()

  const canvas = document.createElement("canvas")
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  canvas.getContext("2d")?.drawImage(video, 0, 0)
  video.pause()
  video.srcObject = null

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Could not take screenshot")),
      "image/jpeg",
      0.8
    )
  )
}
