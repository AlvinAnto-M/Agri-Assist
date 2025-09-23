'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getCropSuggestion, CropSuggestionOutput } from '@/ai/flows/crop-suggestion';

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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { AlertTriangle, Loader2, Sprout } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/use-language';
import { Alert, AlertDescription } from '@/components/ui/alert';

const formSchema = z.object({
  region: z.string().min(1, 'Region is required.'),
  soilType: z.string().min(1, 'Soil type is required.'),
  soilPh: z.string().min(1, 'Soil pH is required.'),
  rainfall: z.string().min(1, 'Average rainfall is required.'),
  weatherData: z.string().min(1, 'Current weather is required.'),
});

export default function CropSuggestionPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CropSuggestionOutput | null>(null);
  const { toast } = useToast();
  const { language } = useLanguage();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      region: '',
      soilType: '',
      soilPh: '',
      rainfall: '',
      weatherData: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const response = await getCropSuggestion({...values, language});
      setResult(response);
    } catch (error) {
      console.error('Error getting crop suggestion:', error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Failed to get crop suggestions from AI. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Find the Perfect Crop</CardTitle>
          <CardDescription>
            Enter details about your farm in Punjab, and our AI will suggest the best crops for you to grow.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="region"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Region in Punjab</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Malwa, Doaba, Majha" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="soilType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Soil Type</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Alluvial, Sandy, Loamy" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="soilPh"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Soil pH</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 7.2" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="rainfall"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Average Annual Rainfall</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 650mm" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="weatherData"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Typical Weather</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Hot summers, cold winters" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Get Suggestions
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="font-headline">AI Recommendations</CardTitle>
          <CardDescription>
            Our AI's top crop picks for your specific conditions will appear here.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow flex flex-col gap-4">
          {loading && (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin mb-4" />
              <p>Analyzing your farm data...</p>
            </div>
          )}
          {!loading && !result && (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8 border-2 border-dashed rounded-lg">
                <Sprout className="h-12 w-12 mb-4" />
                <p className="font-semibold">Your crop suggestions are waiting.</p>
                <p className="text-sm">Fill out the form to get started.</p>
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
                <p style={{whiteSpace: 'pre-wrap'}}>{result.suggestion}</p>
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
