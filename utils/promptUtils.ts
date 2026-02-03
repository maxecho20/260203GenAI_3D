/**
 * 基于 "72 Poses Complete Prompt Reference" 标准实现映射逻辑
 * 输入：相机参数
 * 输出：摄影提示词字符串
 */
export const generatePhotographyPrompt = (
  h: number, // horizontal
  v: number, // vertical
  d: number, // distance
  z: number  // zoom
): string => {
  const parts: string[] = [];

  // 1. 水平角度 (Horizontal Angle)
  // Normalize H to -180 to 180 just in case
  let normalizedH = h % 360;
  if (normalizedH > 180) normalizedH -= 360;
  if (normalizedH < -180) normalizedH += 360;

  if (Math.abs(normalizedH) <= 22.5) {
    parts.push("Front view");
  } else if (normalizedH > 22.5 && normalizedH <= 67.5) {
    parts.push("Right quarter view"); // Camera is to the right of subject (subject looks left) -> standard terminology varies, assuming camera moves right.
  } else if (normalizedH > 67.5 && normalizedH <= 112.5) {
    parts.push("Right side view"); // Profile
  } else if (normalizedH > 112.5 && normalizedH <= 157.5) {
    parts.push("Right back quarter view");
  } else if (Math.abs(normalizedH) > 157.5) {
    parts.push("Back view");
  } else if (normalizedH < -22.5 && normalizedH >= -67.5) {
    parts.push("Left quarter view");
  } else if (normalizedH < -67.5 && normalizedH >= -112.5) {
    parts.push("Left side view");
  } else if (normalizedH < -112.5 && normalizedH >= -157.5) {
    parts.push("Left back quarter view");
  }

  // 2. 垂直角度 (Vertical Angle)
  if (v > 60) {
    parts.push("Overhead view"); // Bird's eye
  } else if (v > 20 && v <= 60) {
    parts.push("High angle");
  } else if (v >= -20 && v <= 20) {
    parts.push("Eye-level");
  } else {
    parts.push("Low angle"); // Worm's eye
  }

  // 3. 景别 (Distance)
  if (d < 3) {
    parts.push("Close-up");
  } else if (d >= 3 && d <= 6) {
    parts.push("Medium shot");
  } else {
    parts.push("Long shot"); // Wide shot
  }

  // 4. 镜头 (Zoom / Focal Length approximation)
  if (z < 0.8) {
    parts.push("Wide angle lens");
  } else if (z > 1.5) {
    parts.push("Telephoto lens");
  } else {
    parts.push("Standard lens");
  }

  return parts.join(", ");
};