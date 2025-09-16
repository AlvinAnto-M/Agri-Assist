'use client';

import { useState } from 'react';
import { detectDisease, DetectDiseaseOutput } from '@/ai/flows/image-based-disease-detection';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { HeartPulse, Leaf, Loader2, Upload } from 'lucide-react';
import Image from 'next/image';

export default function DiseaseDetectionPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DetectDiseaseOutput | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast } = useToast();

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setResult(null);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const photoDataUri = reader.result as string;
      setPreview(photoDataUri);
      try {
        const output = await detectDisease({ photoDataUri });
        setResult(output);
      } catch (error) {
        console.error("Error detecting disease:", error);
        toast({
            variant: 'destructive',
            title: 'Analysis Failed',
            description: 'The AI model could not analyze the image. Please try another one.',
        });
        setPreview(null);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    setPreview(null);
    setResult(null);
    // Reset file input
    const fileInput = document.getElementById('crop-image-upload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Image-Based Disease Detection</CardTitle>
          <CardDescription>
            Upload a photo of a crop leaf or plant, and our AI will analyze it for potential diseases and soil issues.
          </CardDescription>
        </CardHeader>
        <CardContent>
            {!preview && (
                <div className="relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg">
                    <Upload className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-center text-muted-foreground mb-4">
                        Drag and drop an image or click to upload.
                    </p>
                    <Input id="crop-image-upload" type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} accept="image/*" disabled={loading} />
                    {loading && (
                        <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin mb-2" />
                            <p>Analyzing image...</p>
                        </div>
                    )}
                </div>
            )}
            {preview && (
                <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-4">
                        <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
                            <Image src={preview} alt="Crop preview" fill className="object-cover" />
                        </div>
                        <Button onClick={handleReset} variant="outline" className="w-full" disabled={loading}>Upload another image</Button>
                    </div>
                    <div className="space-y-4">
                        {loading && (
                            <div className="flex flex-col items-center justify-center h-full text-muted-foreground rounded-lg bg-secondary/30 p-4">
                                <Loader2 className="h-8 w-8 animate-spin mb-4" />
                                <p>AI is analyzing the image...</p>
                                <p className="text-sm">This may take a moment.</p>
                            </div>
                        )}
                        {result && (
                            <div className='space-y-4'>
                                <Card>
                                    <CardHeader className="flex-row items-center gap-4 space-y-0">
                                        <Leaf className="h-6 w-6 text-primary" />
                                        <CardTitle className="font-headline text-lg m-0">Disease Diagnosis</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm">{result.diseaseDiagnosis}</p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="flex-row items-center gap-4 space-y-0">
                                        <HeartPulse className="h-6 w-6 text-primary" />
                                        <CardTitle className="font-headline text-lg m-0">Soil Recommendations</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm">{result.soilRecommendations}</p>
                                    </CardContent>
                                </Card>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
