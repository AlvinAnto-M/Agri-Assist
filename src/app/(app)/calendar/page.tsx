'use client';

import * as React from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { CalendarEvent } from '@/lib/types';
import { format } from 'date-fns';

const agriculturalEvents: CalendarEvent[] = [
  // Punjab-specific events
  { date: new Date(new Date().getFullYear(), 0, 13), title: 'Lohri', description: 'Celebrates the passing of the winter solstice and the harvest of Rabi crops.', crop: 'General', color: 'bg-red-600' },
  { date: new Date(new Date().getFullYear(), 2, 25), title: 'Holi', description: 'Spring festival, also linked to good harvests and fertility of the land.', crop: 'General', color: 'bg-pink-500' },
  { date: new Date(new Date().getFullYear(), 3, 13), title: 'Vaisakhi (Baisakhi)', description: 'Marks the spring harvest festival for winter crops like wheat.', crop: 'Wheat', color: 'bg-orange-500' },
  { date: new Date(new Date().getFullYear(), 5, 15), title: 'Paddy (Rice) Sowing Starts', description: 'Start of the sowing season for the Kharif rice crop.', crop: 'Rice', color: 'bg-teal-500' },
  { date: new Date(new Date().getFullYear(), 7, 19), title: 'Raksha Bandhan', description: 'A festival that also coincides with the maturing of Kharif crops.', crop: 'General', color: 'bg-purple-500' },
  { date: new Date(new Date().getFullYear(), 9, 1), title: 'Paddy (Rice) Harvesting Starts', description: 'Beginning of the rice harvest season.', crop: 'Rice', color: 'bg-amber-500' },
  { date: new Date(new Date().getFullYear(), 10, 1), title: 'Diwali', description: 'The festival of lights often coincides with the end of the harvest season.', crop: 'General', color: 'bg-yellow-400' },
  { date: new Date(new Date().getFullYear(), 10, 1), title: 'Wheat Sowing Starts', description: 'Optimal window for sowing the Rabi wheat crop begins.', crop: 'Wheat', color: 'bg-lime-600' },
  { date: new Date(new Date().getFullYear(), 10, 15), title: 'Guru Nanak Jayanti', description: 'A major Sikh festival, celebrated with fervor across Punjab.', crop: 'General', color: 'bg-blue-500' },

  // General agricultural events
  { date: new Date(2024, 8, 15), title: 'Wheat Planting Season Begins', description: 'Optimal time to start planting wheat in northern regions.', crop: 'Wheat', color: 'bg-green-500' },
  { date: new Date(2024, 8, 20), title: 'Corn Harvest', description: 'Begin harvesting corn. Check for moisture levels.', crop: 'Corn', color: 'bg-yellow-500' },
  { date: new Date(2024, 9, 5), title: 'Fertilizer Application', description: 'Apply nitrogen-based fertilizers for winter crops.', crop: 'General', color: 'bg-blue-500' },
  { date: new Date(2024, 9, 12), title: 'Pest Scouting for Soybeans', description: 'Check soybean fields for common pests like aphids.', crop: 'Soybeans', color: 'bg-red-500' },
  { date: new Date(2024, 9, 25), title: 'Cover Crop Seeding', description: 'Plant cover crops like rye or clover to improve soil health over winter.', crop: 'General', color: 'bg-purple-500' },
];

export default function CalendarPage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());

  const eventDates = React.useMemo(() => agriculturalEvents.map(event => event.date), []);

  const selectedDayEvents = React.useMemo(() => {
    if (!date) return [];
    return agriculturalEvents.filter(
      event => format(event.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    ).sort((a,b) => a.title.localeCompare(b.title));
  }, [date]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Agriculture Calendar</CardTitle>
        <CardDescription>Key dates and reminders for your farming operations in Punjab.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-2">
        <div className="flex justify-center">
            <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-md border"
            modifiers={{
                event: eventDates,
            }}
            modifiersClassNames={{
                event: 'relative !bg-primary/20',
            }}
            components={{
              DayContent: ({ date, ...props }) => {
                const isEvent = eventDates.some(eventDate => format(eventDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd'));
                return (
                  <div className="relative h-full w-full flex items-center justify-center">
                    <span>{date.getDate()}</span>
                    {isEvent && <span className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-accent" />}
                  </div>
                );
              },
            }}
            />
        </div>
        <div className="space-y-4">
          <h3 className="font-headline text-lg">
            Events for {date ? format(date, 'MMMM do, yyyy') : '...'}
          </h3>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {selectedDayEvents.length > 0 ? (
              selectedDayEvents.map((event, index) => (
                <div key={index} className="flex items-start gap-4 p-4 rounded-lg bg-secondary/30">
                  <span className={`mt-1 block h-3 w-3 flex-shrink-0 rounded-full ${event.color}`} />
                  <div>
                    <p className="font-semibold">{event.title}</p>
                    <p className="text-sm text-muted-foreground">{event.description}</p>
                    <Badge variant="outline" className="mt-2">{event.crop}</Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8 border-2 border-dashed rounded-lg">
                <p>No events scheduled for this day.</p>
                <p className="text-sm">Select a highlighted day to see events.</p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
