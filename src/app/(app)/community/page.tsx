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
import { MessageCircle, PlusCircle, ThumbsUp } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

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

export default function CommunityPage() {
  return (
    <div className="space-y-6">
       <Card>
        <CardHeader>
          <CardTitle className="font-headline">Community Forum</CardTitle>
          <CardDescription>
            Connect with other farmers, ask questions, and share your experiences.
          </CardDescription>
        </CardHeader>
      </Card>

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
    </div>
  );
}
