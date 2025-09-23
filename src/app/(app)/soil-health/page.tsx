'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getSoilHealthRecommendations, SoilHealthRecommendationsOutput } from '@/ai/flows/soil-health-recommendations';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { AlertTriangle, HeartPulse, Loader2, Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { useLanguage } from '@/hooks/use-language';
import { Alert, AlertDescription } from '@/components/ui/alert';

const formSchema = z.object({
  analysisResults: z.string().min(10, 'Please provide detailed analysis results.'),
  photoDataUri: z.string().min(1, 'A photo of the soil is required.'),
});

export default function SoilHealthPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SoilHealthRecommendationsOutput | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast } = useToast();
  const { language } = useLanguage();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      analysisResults: '',
      photoDataUri: '',
    },
  });

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const photoDataUri = reader.result as string;
      setPreview(photoDataUri);
      form.setValue('photoDataUri', photoDataUri);
      form.clearErrors('photoDataUri');
    };
    reader.readAsDataURL(file);
  };
  
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const response = await getSoilHealthRecommendations({...values, language});
      setResult(response);
    } catch (error) {
      console.error('Error getting soil health recommendations:', error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Failed to get recommendations from AI. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Soil Health Recommendations</CardTitle>
          <CardDescription>
            Upload a soil image and your analysis results to get AI-powered recommendations.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="photoDataUri"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Soil Image</FormLabel>
                    <FormControl>
                        <div className="relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg">
                            {preview ? (
                                <Image src={preview} alt="Soil preview" width={100} height={100} className="rounded-md object-cover" />
                            ) : (
                                <Upload className="h-10 w-10 text-muted-foreground" />
                            )}
                            <p className="text-center text-muted-foreground text-sm mt-2">
                                {preview ? "Click to change image" : "Click to upload an image"}
                            </p>
                            <Input id="soil-image-upload" type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} accept="image/*" />
                        </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="analysisResults"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Soil Analysis Results</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Nitrogen: Low, Phosphorus: High, pH: 5.8, Organic Matter: 2.1%"
                        className="min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Provide details on nutrient levels, pH, and other relevant factors.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Get Recommendations
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="font-headline">AI-Generated Plan</CardTitle>
          <CardDescription>
            Your personalized soil improvement plan will be generated here.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow flex flex-col gap-4">
          {loading && (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin mb-4" />
              <p>Crafting your soil plan...</p>
            </div>
          )}
          {!loading && !result && (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8 border-2 border-dashed rounded-lg">
                <HeartPulse className="h-12 w-12 mb-4" />
                <p className="font-semibold">A healthier soil is waiting.</p>
                <p className="text-sm">Provide your data to see your plan.</p>
            </div>
          )}
          {result && (
            <div className="space-y-4">
              {result.audioOutput && (
                <audio controls src={result.audioOutput} className="w-full h-10">
                  Your browser does not support the audio element.
                </audio>
              )}
              <div className="prose prose-sm max-w-none dark:prose-invert rounded-lg bg-secondary/30 p-4">
                <p style={{whiteSpace: 'pre-wrap'}}>{result.recommendations}</p>
              </div>
            </div>
          )}
          <div className="mt-auto">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                AgriAssist can make mistakes. Please verify important information.
              </AlertDescription>
            </Alert>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
