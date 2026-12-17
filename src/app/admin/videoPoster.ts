// Decode a single local frame. Only the poster and the original MP4 are uploaded.
export async function videoPoster(file: File) {
  if (file.size > 20 * 1024 * 1024) throw { error: "large" };
  const player = document.createElement("video");
  player.muted = true;
  player.playsInline = true;
  const url = URL.createObjectURL(file);
  const timeout = AbortSignal.timeout(20000);
  try {
    await new Promise<void>((resolve, reject) => {
      player.onerror = reject;
      timeout.onabort = reject;
      player.onloadedmetadata = () => {
        if (!player.videoWidth || !Number.isFinite(player.duration) || player.duration <= 0) {
          reject();
          return;
        }
        player.currentTime = Math.min(3, player.duration / 5);
      };
      player.onseeked = () => resolve();
      player.src = url;
    });
    const canvas = document.createElement("canvas");
    const ratio = Math.min(1, 1280 / Math.max(player.videoWidth, player.videoHeight));
    canvas.width = Math.round(player.videoWidth * ratio);
    canvas.height = Math.round(player.videoHeight * ratio);
    canvas.getContext("2d")!.drawImage(player, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((value) => (value ? resolve(value) : reject()), "image/jpeg", 0.94),
    );
    return {
      poster: new File([blob], "poster.jpg", { type: blob.type }),
      duration: Math.max(1, Math.round(player.duration)),
    };
  } catch {
    throw { error: "video" };
  } finally {
    timeout.onabort = null;
    player.removeAttribute("src");
    player.load();
    URL.revokeObjectURL(url);
  }
}
