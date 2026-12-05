/**
 * Few cores and little memory together. Safari and Firefox do not report memory, so they are never
 * called weak: a wrong guess would nag a capable device.
 */
export function isWeakDevice(device: {
  hardwareConcurrency?: number;
  deviceMemory?: number;
}): boolean {
  const { hardwareConcurrency, deviceMemory } = device;
  if (hardwareConcurrency === undefined || deviceMemory === undefined) return false;
  return hardwareConcurrency <= 4 && deviceMemory <= 4;
}
