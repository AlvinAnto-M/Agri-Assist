'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

// Import data sources
import governmentSchemes from '@/lib/government-schemes.json';
import placeholderImages from '@/lib/placeholder-images.json';
import type { CalendarEvent } from '@/lib/types';

// Hardcoded data from other pages for demonstration
const cropPrices = [
  { name: 'Wheat', variety: 'Dara', market: 'Moga', price: '₹2,350/quintal' },
  { name: 'Paddy (Rice)', variety: 'Grade A', market: 'Amritsar', price: '₹2,203/quintal' },
  { name: 'Cotton', variety: 'MCU-5', market: 'Bathinda', price: '₹7,000/quintal' },
  { name: 'Maize', variety: 'Hybrid', market: 'Ludhiana', price: '₹2,200/quintal' },
];

const communityPosts = [
  {
    id: 1,
    author: 'Gurpreet Singh',
    avatar: 'GS',
    avatarImage: 'https://picsum.photos/seed/user1/40/40',
    time: '2 hours ago',
    content:
      'Has anyone tried the new wheat variety recommended for the Majha region? I am thinking of planting it this season and would like to know about its yield and resistance to yellow rust.',
    likes: 12,
    comments: 3,
  },
  {
    id: 2,
    author: 'Harman Kaur',
    avatar: 'HK',
    avatarImage: 'https://picsum.photos/seed/user2/40/40',
    time: '5 hours ago',
    content:
      'I am facing a serious issue with whitefly in my cotton crop near Bathinda. The recommended pesticides are not working effectively. Any organic solutions that have worked for you?',
    likes: 8,
    comments: 5,
  },
  {
    id: 3,
    author: 'Manpreet Singh',
    avatar: 'MS',
    avatarImage: 'https://picsum.photos/seed/user3/40/40',
    time: '1 day ago',
    content:
      'What is the best time for soil testing in the Doaba region? I want to prepare my fields for the upcoming potato season.',
    likes: 25,
    comments: 10,
  },
];

const availableEquipment = [
    {
        id: 1,
        name: 'Swaraj 855 FE Tractor',
        owner: 'Balwinder Singh',
        location: 'Moga',
        price: '₹2500/day',
        image: 'https://picsum.photos/seed/tractor1/200/200',
        hint: 'red tractor'
    },
    {
        id: 2,
        name: 'John Deere 5050D Tractor',
        owner: 'Jaskaran Gill',
        location: 'Ludhiana',
        price: '₹2800/day',
        image: 'https://picsum.photos/seed/tractor2/200/200',
        hint: 'green tractor'
    },
    {
        id: 3,
        name: 'Super Seeder Machine',
        owner: 'Rupinder Kaur',
        location: 'Amritsar',
        price: '₹3500/day',
        image: 'https://picsum.photos/seed/seeder1/200/200',
        hint: 'seeder machine'
    }
];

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


const dataSources = {
  'Government Schemes (`src/lib/government-schemes.json`)': governmentSchemes,
  'Placeholder Images (`src/lib/placeholder-images.json`)': placeholderImages,
  'Crop Prices (Hardcoded Data)': cropPrices,
  'Community Posts (Hardcoded Data)': communityPosts,
  'Shared Equipment (Hardcoded Data)': availableEquipment,
  'Calendar Events (Hardcoded Data)': agriculturalEvents,
};

export default function DbViewerPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Application Data Viewer</CardTitle>
          <CardDescription>
            This application uses static JSON files and hardcoded arrays instead of a traditional database. Here is a view of the data being used across the app.
          </CardDescription>
        </CardHeader>
      </Card>
      <Accordion type="single" collapsible className="w-full">
        {Object.entries(dataSources).map(([name, data]) => (
          <AccordionItem value={name} key={name}>
            <AccordionTrigger className="text-lg font-semibold">{name}</AccordionTrigger>
            <AccordionContent>
              <Card className="bg-secondary/30">
                <CardContent className="p-4">
                  <pre className="text-sm whitespace-pre-wrap overflow-auto max-h-[500px]">
                    {JSON.stringify(data, null, 2)}
                  </pre>
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
