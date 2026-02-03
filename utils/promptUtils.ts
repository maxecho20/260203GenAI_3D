import { LightData } from '../types';

/**
 * 分析灯光布局生成提示词
 */
const generateLightingPrompt = (allLights: LightData[]): string => {
  // Only consider enabled lights
  const lights = allLights.filter(l => l.enabled);

  if (lights.length === 0) return "Natural lighting";

  const parts: string[] = [];
  
  // 1. Analyze Positions relative to subject (0,0)
  // Assuming camera is at 0 degrees horizontal for relative calculation, 
  // but strictly we describe absolute setup or effect.
  
  let hasRimLight = false;
  let hasSideLight = false;
  let hasColor = false;

  lights.forEach(light => {
    // Check for color gels (anything not close to white)
    if (light.color.toLowerCase() !== '#ffffff' && light.color.toLowerCase() !== '#fff') {
      hasColor = true;
    }

    // Normalize angle
    let h = light.horizontalAngle % 360;
    if (h > 180) h -= 360;
    if (h < -180) h += 360;

    // Analyze direction (Backlight/Rim)
    if (Math.abs(h) > 135) {
      hasRimLight = true;
    } else if (Math.abs(h) > 45 && Math.abs(h) <= 135) {
      hasSideLight = true;
    }
  });

  if (lights.length === 1) {
    const l = lights[0];
    let h = l.horizontalAngle % 360;
    if (h > 180) h -= 360;
    if (h < -180) h += 360;

    if (Math.abs(h) < 45) parts.push("Soft frontal lighting");
    else if (Math.abs(h) > 135) parts.push("Silhouette lighting, Backlight");
    else parts.push("Dramatic side lighting, Chiaroscuro");
  } else {
    if (lights.length === 2) parts.push("Two-point lighting");
    else if (lights.length >= 3) parts.push("Studio lighting, Three-point setup");
    
    if (hasRimLight) parts.push("Rim lighting");
    if (hasSideLight) parts.push("Volumetric lighting");
  }

  if (hasColor) {
    parts.push("Cinematic gel lighting, Colored lights");
  } else {
    parts.push("Professional studio lighting");
  }

  return Array.from(new Set(parts)).join(", ");
};

export const generatePhotographyPrompt = (
  h: number, // horizontal
  v: number, // vertical
  d: number, // distance
  z: number, // zoom
  lights: LightData[] = [] // Optional for backward compatibility
): string => {
  const parts: string[] = [];

  // --- Camera Angles (Existing Logic) ---
  let normalizedH = h % 360;
  if (normalizedH > 180) normalizedH -= 360;
  if (normalizedH < -180) normalizedH += 360;

  if (Math.abs(normalizedH) <= 22.5) {
    parts.push("Front view");
  } else if (normalizedH > 22.5 && normalizedH <= 67.5) {
    parts.push("Right quarter view");
  } else if (normalizedH > 67.5 && normalizedH <= 112.5) {
    parts.push("Right side view");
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

  if (v > 60) parts.push("Overhead view");
  else if (v > 20 && v <= 60) parts.push("High angle");
  else if (v >= -20 && v <= 20) parts.push("Eye-level");
  else parts.push("Low angle");

  if (d < 3) parts.push("Close-up");
  else if (d >= 3 && d <= 6) parts.push("Medium shot");
  else parts.push("Long shot");

  if (z < 0.8) parts.push("Wide angle lens");
  else if (z > 1.5) parts.push("Telephoto lens");
  else parts.push("Standard lens");

  // --- Lighting Prompt Integration ---
  const lightingPrompt = generateLightingPrompt(lights);
  if (lightingPrompt) {
    parts.push(lightingPrompt);
  }

  return parts.join(", ");
};