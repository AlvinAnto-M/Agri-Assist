'use client';

import * as React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink, Filter } from 'lucide-react';
import schemesData from '@/lib/government-schemes.json';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from '@/components/ui/label';

const allCategories = Array.from(new Set(schemesData.governmentSchemes.flatMap(s => s.categories)));
const allTargetFarmers = Array.from(new Set(schemesData.governmentSchemes.flatMap(s => s.targetFarmers)));

export default function GovernmentSchemesPage() {
    const [filteredSchemes, setFilteredSchemes] = React.useState(schemesData.governmentSchemes);
    const [categoryFilter, setCategoryFilter] = React.useState('All');
    const [targetFilter, setTargetFilter] = React.useState('All');
    const [issuingBodyFilter, setIssuingBodyFilter] = React.useState('All');

    React.useEffect(() => {
        let schemes = schemesData.governmentSchemes;

        if (categoryFilter !== 'All') {
            schemes = schemes.filter(s => s.categories.includes(categoryFilter));
        }

        if (targetFilter !== 'All') {
            schemes = schemes.filter(s => s.targetFarmers.includes(targetFilter));
        }
        
        if (issuingBodyFilter !== 'All') {
            schemes = schemes.filter(s => s.issuingBody === issuingBodyFilter);
        }

        setFilteredSchemes(schemes);

    }, [categoryFilter, targetFilter, issuingBodyFilter]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Government Schemes for Farmers</CardTitle>
          <CardDescription>
            Explore central and state government schemes to support your farming activities.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 mb-6 border rounded-lg bg-secondary/30">
                <div className="space-y-2">
                    <Label htmlFor="category-filter">Filter by Category</Label>
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                        <SelectTrigger id="category-filter">
                            <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="All">All Categories</SelectItem>
                            {allCategories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="target-filter">Filter by Target Audience</Label>
                    <Select value={targetFilter} onValueChange={setTargetFilter}>
                        <SelectTrigger id="target-filter">
                            <SelectValue placeholder="Select Audience" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="All">All Farmers</SelectItem>
                            {allTargetFarmers.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="body-filter">Filter by Issuing Body</Label>
                    <Select value={issuingBodyFilter} onValueChange={setIssuingBodyFilter}>
                        <SelectTrigger id="body-filter">
                            <SelectValue placeholder="Select Body" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="All">All Governments</SelectItem>
                            <SelectItem value="Government of India">Government of India</SelectItem>
                            <SelectItem value="Government of Punjab">Government of Punjab</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
             {filteredSchemes.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                    <Filter className="mx-auto h-12 w-12 mb-4" />
                    <p className="font-semibold">No schemes match your selected filters.</p>
                    <p className="text-sm">Please try broadening your search criteria.</p>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredSchemes.map((scheme) => (
                    <Card key={scheme.schemeName} className="flex flex-col">
                        <CardHeader>
                        <div className="flex justify-between items-start gap-4">
                            <CardTitle className="text-lg">{scheme.schemeName}</CardTitle>
                            <Badge variant={scheme.issuingBody === 'Government of Punjab' ? 'secondary' : 'default'}>
                                {scheme.issuingBody}
                            </Badge>
                        </div>
                        </CardHeader>
                        <CardContent className="flex-grow space-y-4">
                        <p className="text-sm text-muted-foreground">{scheme.description}</p>
                        <div>
                            <h4 className="font-semibold text-sm mb-2">Eligibility</h4>
                            <p className="text-sm text-muted-foreground">{scheme.eligibility}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {scheme.categories.map(cat => <Badge key={cat} variant="outline">{cat}</Badge>)}
                        </div>
                        </CardContent>
                        <CardFooter>
                        <Button asChild className="w-full">
                            <a href={scheme.officialLink} target="_blank" rel="noopener noreferrer">
                            Visit Scheme Page <ExternalLink className="ml-2" />
                            </a>
                        </Button>
                        </CardFooter>
                    </Card>
                    ))}
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}