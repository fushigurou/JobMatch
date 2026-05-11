<?php

namespace App\Controller;

use App\Service\DeepSeekCvParserService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

final class CvParserController extends AbstractController
{
    private const MAX_CV_SIZE_BYTES = 5 * 1024 * 1024;

    #[Route('/api/cv/parse', name: 'api_cv_parse', methods: ['POST'])]
    #[IsGranted('IS_AUTHENTICATED_FULLY')]
    public function parse(Request $request, DeepSeekCvParserService $cvParser): JsonResponse
    {
        $file = $request->files->get('cv');

        if (!$file instanceof UploadedFile) {
            return $this->json([
                'success' => false,
                'error' => 'Upload a PDF file before parsing.',
            ], 422);
        }

        if (!$file->isValid()) {
            return $this->json([
                'success' => false,
                'error' => 'The PDF upload failed. Please try again.',
            ], 422);
        }

        $mimeType = $file->getMimeType() ?: $file->getClientMimeType();

        if ($mimeType !== 'application/pdf') {
            return $this->json([
                'success' => false,
                'error' => 'Only PDF files are supported.',
            ], 422);
        }

        if (($file->getSize() ?? 0) >= self::MAX_CV_SIZE_BYTES) {
            return $this->json([
                'success' => false,
                'error' => 'PDF files must be under 5 MB.',
            ], 422);
        }

        try {
            return $this->json([
                'success' => true,
                'data' => $cvParser->parseFromPdf($file),
            ]);
        } catch (\Throwable $exception) {
            return $this->json([
                'success' => false,
                'error' => $exception->getMessage(),
            ], 500);
        }
    }
}
