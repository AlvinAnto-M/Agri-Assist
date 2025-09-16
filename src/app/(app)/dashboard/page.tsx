import Image from 'next/image';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  ArrowUpRight,
  Cloud,
  Droplets,
  Leaf,
  MessagesSquare,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';

const weatherImage = PlaceHolderImages.find(p => p.id === 'dashboard-hero');

const cropPrices = [
  { name: 'Wheat', variety: 'Hard Red Winter', market: 'Chicago', price: '$6.50/bushel' },
  { name: 'Corn', variety: 'No. 2 Yellow', market: 'Omaha', price: '$4.75/bushel' },
  { name: 'Soybeans', variety: 'No. 1 Yellow', market: 'St. Louis', price: '$13.20/bushel' },
  { name: 'Cotton', variety: 'Upland', market: 'Memphis', price: '$0.85/lb' },
];

const quickActions = [
    { title: "AI Advisory", description: "Get expert advice", href: "/advisory", icon: MessagesSquare},
    { title: "Disease Detection", description: "Scan your crops", href: "/disease-detection", icon: Leaf}
]

export default function DashboardPage() {
  return (
    <div className="flex-1 space-y-4">
      <Card className="relative w-full overflow-hidden">
        {weatherImage && (
          <Image
            src={weatherImage.imageUrl}
            alt={weatherImage.description}
            data-ai-hint={weatherImage.imageHint}
            fill
            className="object-cover"
          />
        )}
        <div className="relative bg-gradient-to-t from-black/60 to-transparent p-6 md:p-8">
            <CardHeader className="p-0">
                <CardTitle className="font-headline text-3xl text-white">
                    Welcome to AgriAssist
                </CardTitle>
                <CardDescription className="text-gray-200 max-w-lg">
                    Your AI-powered companion for smarter farming. Get real-time insights and make data-driven decisions.
                </CardDescription>
            </CardHeader>
        </div>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="font-headline">Real-Time Crop Prices</CardTitle>
            <CardDescription>Up-to-date market prices for key crops.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Crop</TableHead>
                  <TableHead>Variety</TableHead>
                  <TableHead>Market</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cropPrices.map((crop) => (
                  <TableRow key={crop.name}>
                    <TableCell className="font-medium">{crop.name}</TableCell>
                    <TableCell>{crop.variety}</TableCell>
                    <TableCell>{crop.market}</TableCell>
                    <TableCell className="text-right">{crop.price}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="font-headline">Weather Forecast</CardTitle>
            <CardDescription>Your local weather for the next 24 hours.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
                <div className='flex items-center gap-4'>
                    <Sun className="h-10 w-10 text-accent" />
                    <div>
                        <p className="text-4xl font-bold">28°C</p>
                        <p className="text-muted-foreground">Sunny</p>
                    </div>
                </div>
                <div className='text-right space-y-1 text-sm'>
                    <div className='flex items-center gap-2 justify-end'><Thermometer className='h-4 w-4 text-muted-foreground' /><span>Feels like 30°C</span></div>
                    <div className='flex items-center gap-2 justify-end'><Droplets className='h-4 w-4 text-muted-foreground' /><span>Humidity: 65%</span></div>
                    <div className='flex items-center gap-2 justify-end'><Wind className='h-4 w-4 text-muted-foreground' /><span>Wind: 10 km/h</span></div>
                </div>
            </div>
            <div className='grid grid-cols-2 sm:grid-cols-4 gap-2 text-center'>
                {['Now', '+3h', '+6h', '+9h'].map((time, i) => (
                    <div key={time} className='p-2 rounded-md bg-secondary/30'>
                        <p className='text-sm font-medium'>{time}</p>
                        <Cloud className='h-6 w-6 mx-auto my-1 text-primary' />
                        <p className='text-sm text-muted-foreground'>{28 - i}°C</p>
                    </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {quickActions.map(action => (
            <Card key={action.title} className="hover:bg-muted/50 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="font-headline text-lg">{action.title}</CardTitle>
                    <action.icon className="w-5 h-5 text-primary" />
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">{action.description}</p>
                    <Button asChild size="sm">
                        <Link href={action.href}>Go <ArrowUpRight className="ml-2 h-4 w-4" /></Link>
                    </Button>
                </CardContent>
            </Card>
        ))}
      </div>
    </div>
  );
}
