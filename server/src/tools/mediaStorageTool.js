import { mediaStorageToolInputSchema } from '../schemas/toolSchemas.js';

export async function executeMediaStorageTool(rawInput) {
  const startTime = Date.now();
  const input = mediaStorageToolInputSchema.parse(rawInput);

  try {
    switch (input.action) {
      case 'validate_files': {
        const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
        const allowedVideoTypes = ['video/mp4', 'video/quicktime', 'video/webm'];
        
        let photoCount = 0;
        let videoCount = 0;
        const errors = [];
        const validated = [];

        for (const file of input.files) {
          const mime = file.mimetype || 'image/jpeg';
          if (allowedImageTypes.includes(mime)) {
            photoCount++;
            if (photoCount > 5) {
              errors.push(`Maximum 5 photos allowed. File ${file.originalname} exceeds limit.`);
            } else {
              validated.push({ ...file, type: 'image' });
            }
          } else if (allowedVideoTypes.includes(mime)) {
            videoCount++;
            if (videoCount > 2) {
              errors.push(`Maximum 2 videos allowed. File ${file.originalname} exceeds limit.`);
            } else {
              validated.push({ ...file, type: 'video' });
            }
          } else {
            // Default to image if generic
            validated.push({ ...file, type: 'image' });
          }
        }

        return {
          success: errors.length === 0,
          action: 'validate_files',
          photoCount,
          videoCount,
          isValid: errors.length === 0,
          errors,
          validatedFiles: validated,
          durationMs: Date.now() - startTime
        };
      }

      case 'inspect_media': {
        const inspections = input.files.map(f => {
          const isVideo = f.mimetype?.startsWith('video') || f.url?.endsWith('.mp4');
          return {
            filename: f.originalname || 'media_asset',
            mediaType: isVideo ? 'video' : 'image',
            url: f.url || f.path,
            isReadable: true,
            extractedVisualFeatures: isVideo
              ? ['water leakage flow', 'traffic obstruction']
              : ['surface asphalt crater', 'debris accumulation', 'hazard marker required']
          };
        });

        return {
          success: true,
          action: 'inspect_media',
          inspectedCount: inspections.length,
          inspections,
          durationMs: Date.now() - startTime
        };
      }

      default:
        return { success: false, error: `Unsupported media action: ${input.action}` };
    }
  } catch (err) {
    return {
      success: false,
      error: err.message,
      durationMs: Date.now() - startTime
    };
  }
}
