/**
 * Recording and replay stay in the browser. Speech recognition does not,
 * unless the browser can run it on the device.
 */
export function recognitionNotice(onDevice: boolean): string {
  if (onDevice) {
    return 'Speech recognition is on this device. Your recording and replay stay in this browser. You can type instead.'
  }
  return 'Speech recognition may send audio to a server. Your recording and replay stay in this browser. You can type instead.'
}

type AvailabilityCtor = {
  available?: (opts: { langs: string[]; processLocally: boolean }) => Promise<string>
}

/** True only when the browser reports an on-device recogniser is already installed. */
export async function prefersOnDeviceRecognition(Ctor: AvailabilityCtor | undefined): Promise<boolean> {
  if (!Ctor || typeof Ctor.available !== 'function') return false
  try {
    const status = await Ctor.available({ langs: ['en-US'], processLocally: true })
    return status === 'available'
  } catch {
    return false
  }
}
