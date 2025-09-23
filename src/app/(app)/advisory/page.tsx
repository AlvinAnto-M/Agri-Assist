'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { aiPoweredAdvisory, AiPoweredAdvisoryOutput } from '@/ai/flows/ai-powered-advisory';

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
import { AlertTriangle, Loader2, MessagesSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/use-language';
import { Alert, AlertDescription } from '@/components/ui/alert';

const formSchema = z.object({
  query: z.string().min(10, 'Please describe your question in more detail.'),
  region: z.string().min(1, 'Region is required.'),
  soilType: z.string().min(1, 'Soil type is required.'),
  soilPh: z.string().min(1, 'Soil pH is required.'),
  rainfall: z.string().min(1, 'Average rainfall is required.'),
  weatherData: z.string().min(1, 'Current weather is required.'),
});

export default function AiAdvisoryPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiPoweredAdvisoryOutput | null>(null);
  const { toast } = useToast();
  const { language } = useLanguage();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      query: '',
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
      const response = await aiPoweredAdvisory({...values, language});
      setResult(response);
    } catch (error) {
      console.error('Error getting AI advisory:', error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Failed to get advice from AI. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">AI-Powered Advisory</CardTitle>
          <CardDescription>
            Ask our AI assistant anything about farming in Punjab. Provide as much context as you can for the best advice.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="query"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Question</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., ਕਣਕ ਦੀ ਫਸਲ ਤੇ ਇਸ ਮੌਸਮ ਵਿੱਚ ਤੇਲੇ ਨੂੰ ਕਿਵੇਂ ਕਾਬੂ ਕਰੀਏ?"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="region"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Region/Location in Punjab</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Malwa, Doaba" {...field} />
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
                        <Input placeholder="e.g., Retli, Chikni" {...field} />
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
                        <Input placeholder="e.g., 7.5" {...field} />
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
                      <FormLabel>Current Weather / Forecast</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Sunny, 32°C, chance of rain tomorrow" {...field} />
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
                Get Advice
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="font-headline">Your Answer from AgriAssist AI</CardTitle>
          <CardDescription>
            The AI's response to your query will appear below.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow flex flex-col gap-4">
          {loading && (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin mb-4" />
              <p>Thinking...</p>
            </div>
          )}
          {!loading && !result && (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8 border-2 border-dashed rounded-lg">
                <MessagesSquare className="h-12 w-12 mb-4" />
                <p className="font-semibold">Have a question?</p>
                <p className="text-sm">Fill out the form and our AI will help.</p>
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
                <p style={{whiteSpace: 'pre-wrap'}}>{result.advice}</p>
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
