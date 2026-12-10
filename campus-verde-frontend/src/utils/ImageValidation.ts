export const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

export function validateImage(
    file: File,
    maxSizeMB: number = 5
): string | null {

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return "Invalid image format.";
    }

    const maxSizeBytes = maxSizeMB * 1024 * 1024;

    if (file.size > maxSizeBytes) {
        return `Image size must not exceed ${maxSizeMB}MB.`;
    }

    return null;
}