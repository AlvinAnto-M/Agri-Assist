'use client';

import { useState } from 'react';
import { detectDisease, DetectDiseaseOutput } from '@/ai/flows/image-based-disease-detection';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { HeartPulse, Leaf, Loader2, Upload, Languages, Recycle, FlaskConical, AlertTriangle } from 'lucide-react';
import Image from 'next/image';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/hooks/use-language';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function DiseaseDetectionPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DetectDiseaseOutput | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const { language, setLanguage } = useLanguage();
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
        const output = await detectDisease({ photoDataUri, language });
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
  
  const handleLanguageChange = (lang: 'en' | 'pa') => {
    setLanguage(lang);
    if(preview) {
        // re-run analysis if image is already present
        const fileInput = document.getElementById('crop-image-upload') as HTMLInputElement;
        const file = fileInput?.files?.[0];
        if(file) {
            handleFileChange({ target: { files: [file] } } as any);
        } else {
             handleFileChange({ target: { files: [dataURLtoFile(preview, 'crop.jpg')] } } as any);
        }
    }
  }
  
  // Helper to convert data URL to File object
  const dataURLtoFile = (dataurl: string, filename: string) => {
    let arr = dataurl.split(','), mimeMatch = arr[0].match(/:(.*?);/), mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    let bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
  }


  const handleReset = () => {
    setPreview(null);
    setResult(null);
    const fileInput = document.getElementById('crop-image-upload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="font-headline">Image-Based Disease Detection</CardTitle>
              <CardDescription>
                Upload a crop photo for AI analysis. Get diagnosis, recovery visuals, and audio feedback.
              </CardDescription>
            </div>
             <div className="flex items-center gap-4">
                <Languages className="h-5 w-5 text-muted-foreground"/>
                <RadioGroup value={language} onValueChange={(value) => handleLanguageChange(value as 'en' | 'pa')} className="flex gap-4">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="en" id="en" />
                    <Label htmlFor="en">English</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pa" id="pa" />
                    <Label htmlFor="pa">Punjabi</Label>
                  </div>
                </RadioGroup>
              </div>
          </div>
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
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-muted-foreground text-center block mb-2">Your Plant</Label>
                                <div className="relative aspect-square w-full overflow-hidden rounded-lg border">
                                    <Image src={preview} alt="Crop preview" fill className="object-cover" />
                                </div>
                            </div>
                            <div>
                                <Label className="text-muted-foreground text-center block mb-2">Healthy Plant</Label>
                                <div className="relative aspect-square w-full overflow-hidden rounded-lg border bg-secondary">
                                {loading && !result && <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div> }
                                {result?.recoveryImage ? 
                                    <Image src={result.recoveryImage} alt="Recovered crop" fill className="object-cover" />
                                    : <div className="flex items-center justify-center h-full text-muted-foreground text-xs text-center p-2">Image generation failed or is unavailable.</div>
                                }
                                </div>
                            </div>
                        </div>
                         <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription>
                                AgriAssist can make mistakes. Please verify important information.
                            </AlertDescription>
                        </Alert>
                        <Button onClick={handleReset} variant="outline" className="w-full" disabled={loading}>
                            <Recycle className="mr-2"/>
                            Analyze Another Image
                        </Button>
                    </div>
                    <div className="space-y-4">
                        {loading && !result && (
                            <div className="flex flex-col items-center justify-center h-full text-muted-foreground rounded-lg bg-secondary/30 p-4">
                                <Loader2 className="h-8 w-8 animate-spin mb-4" />
                                <p>AI is analyzing the image...</p>
                                <p className="text-sm">This may take a moment.</p>
                            </div>
                        )}
                        {result && (
                            <div className='space-y-4'>
                                <Card>
                                    <CardHeader className="pb-2">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <Leaf className="h-6 w-6 text-primary" />
                                                <CardTitle className="font-headline text-lg m-0">AI Analysis</CardTitle>
                                            </div>
                                            {result.audioOutput && (
                                                <audio controls src={result.audioOutput} className="h-8">
                                                    Your browser does not support the audio element.
                                                </audio>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4 pt-4">
                                        <div>
                                            <h4 className="font-semibold text-sm mb-1 flex items-center gap-2"><Leaf className="h-4 w-4"/>Disease Diagnosis</h4>
                                            <p className="text-sm text-muted-foreground">{result.diseaseDiagnosis}</p>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-sm mb-1 flex items-center gap-2"><FlaskConical className="h-4 w-4"/>Pesticide Recommendation</h4>
                                            <p className="text-sm text-muted-foreground">{result.pesticideRecommendation}</p>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-sm mb-1 flex items-center gap-2"><HeartPulse className="h-4 w-4"/>Soil Recommendations</h4>
                                            <p className="text-sm text-muted-foreground">{result.soilRecommendations}</p>
                                        </div>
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
