'use client';

import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageCircle, PlusCircle, ThumbsUp, Tractor, Search } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
]

export default function CommunityPage() {
  const [activeTab, setActiveTab] = React.useState('forum');

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Community Hub</CardTitle>
          <CardDescription>
            {activeTab === 'forum' 
              ? "Connect with other farmers, ask questions, and share your experiences."
              : "Share and rent farming equipment with farmers near you."
            }
          </CardDescription>
        </CardHeader>
      </Card>

    <Tabs defaultValue="forum" onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="forum">Community Forum</TabsTrigger>
            <TabsTrigger value="share">Equipment Share</TabsTrigger>
        </TabsList>
        <TabsContent value="forum" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                    {communityPosts.map((post) => (
                        <Card key={post.id}>
                        <CardHeader className="flex flex-row items-center gap-4">
                            <Avatar>
                                <AvatarImage src={post.avatarImage} alt={post.author} />
                                <AvatarFallback>{post.avatar}</AvatarFallback>
                            </Avatar>
                            <div className="w-full">
                                <div className="flex justify-between items-center">
                                    <p className="font-semibold">{post.author}</p>
                                    <p className="text-xs text-muted-foreground">{post.time}</p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm">{post.content}</p>
                        </CardContent>
                        <CardFooter className="flex gap-4">
                            <Button variant="ghost" size="sm">
                                <ThumbsUp className="mr-2" /> {post.likes}
                            </Button>
                            <Button variant="ghost" size="sm">
                                <MessageCircle className="mr-2" /> {post.comments}
                            </Button>
                        </CardFooter>
                        </Card>
                    ))}
                </div>
                <div className="space-y-4">
                    <Card>
                        <CardHeader>
                        <CardTitle className="font-headline text-lg flex items-center gap-2">
                            <PlusCircle className="h-5 w-5 text-primary" />
                            Create a New Post
                        </CardTitle>
                        </CardHeader>
                        <CardContent>
                        <Textarea placeholder="Share your thoughts or ask a question..." />
                        </CardContent>
                        <CardFooter>
                        <Button>Post to Community</Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </TabsContent>
        <TabsContent value="share" className="mt-6">
            <Card className="bg-secondary/30">
                <CardHeader className="text-center">
                    <CardTitle className="font-headline text-2xl">Welcome to Equipment Share</CardTitle>
                    <CardDescription className="max-w-prose mx-auto">
                        Here you can rent out your farm machinery to fellow farmers or find the equipment you need to hire. It's a great way to earn extra income from your tools and save money when you need something for a short time. Let's grow together!
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col sm:flex-row justify-center items-center gap-4">
                     <Button size="lg"><Search className="mr-2"/>Find Equipment to Rent</Button>
                     <Button size="lg" variant="secondary"><Tractor className="mr-2"/>List Your Equipment</Button>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                <div className="md:col-span-1">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline text-lg">Find Equipment Near You</CardTitle>
                            <p className="text-sm text-muted-foreground pt-1">Use the filters below to find what you need.</p>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <div className="space-y-2">
                                <Label htmlFor="equipment-type">What do you need?</Label>
                                <Input id="equipment-type" placeholder="e.g., Tractor, Thresher, Drone" />
                           </div>
                           <div className="space-y-2">
                                <Label htmlFor="location">Near (Location)</Label>
                                <Input id="location" placeholder="e.g., Moga" />
                           </div>
                            <div className="space-y-2">
                                <Label htmlFor="date">Select Date</Label>
                                <Input id="date" type="date" />
                           </div>
                           <Button className="w-full">
                                <Search className="mr-2" /> Search
                           </Button>
                        </CardContent>
                    </Card>

                     <Card className="mt-6">
                        <CardHeader>
                            <CardTitle className="font-headline text-lg">List Your Machinery</CardTitle>
                            <p className="text-sm text-muted-foreground pt-1">Help a fellow farmer and earn extra income.</p>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <div className="space-y-2">
                                <Label htmlFor="list-equipment-type">Equipment Type</Label>
                                <Input id="list-equipment-type" placeholder="e.g., Tractor" />
                           </div>
                            <div className="space-y-2">
                                <Label htmlFor="make-model">Make/Model</Label>
                                <Input id="make-model" placeholder="e.g., Swaraj 855 FE" />
                           </div>
                           <div className="space-y-2">
                                <Label htmlFor="list-location">Your Location (Village/City)</Label>
                                <Input id="list-location" placeholder="e.g., Moga" />
                           </div>
                           <div className="space-y-2">
                                <Label htmlFor="list-dates">Available Dates</Label>
                                <Input id="list-dates" type="date" />
                           </div>
                           <div className="space-y-2">
                                <Label htmlFor="price">Price per Day</Label>
                                <Input id="price" placeholder="e.g., ₹2500" />
                           </div>
                           <Button className="w-full">
                                <PlusCircle className="mr-2" /> List My Equipment
                           </Button>
                        </CardContent>
                    </Card>
                </div>
                <div className="md:col-span-2">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {availableEquipment.map(item => (
                            <Card key={item.id} className="overflow-hidden">
                                <div className="relative h-40 w-full">
                                    <Avatar className="h-full w-full rounded-none">
                                        <AvatarImage src={item.image} alt={item.name} data-ai-hint={item.hint} className="object-cover" />
                                        <AvatarFallback>{item.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                </div>
                                <CardHeader>
                                    <CardTitle>{item.name}</CardTitle>
                                    <CardDescription>Owner: {item.owner}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex justify-between items-center">
                                        <p className="text-sm text-muted-foreground">{item.location}</p>
                                        <p className="font-semibold text-primary">{item.price}</p>
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button className="w-full">Request to Rent</Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>
        </TabsContent>
    </Tabs>
    </div>
  );
}
