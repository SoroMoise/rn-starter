import { requireOptionalNativeModule } from 'expo-modules-core'

type VisibleRenderingNativeModule = {
  beginSystemDialog(): void
  endSystemDialog(): void
}

const native = requireOptionalNativeModule<VisibleRenderingNativeModule>('VisibleRendering')

export async function drawBehindSystemDialog<T>(request: () => Promise<T>): Promise<T> {
  native?.beginSystemDialog()
  try {
    return await request()
  } finally {
    native?.endSystemDialog()
  }
}
