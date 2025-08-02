/**
 * @fileOverview This component renders a card for a single learning track.
 * It displays the track's title, description, icon, and the user's progress,
 * along with a button to start or continue learning.
 */

import Link from 'next/link';
import { type LucideIcon } from 'lucide-react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

/**
 * Defines the props for the LearningTrackCard component.
 */
type LearningTrackCardProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  progress: number;
  curriculumId: string;
};

/**
 * A card component that provides an entry point to a specific learning track.
 * @param {LearningTrackCardProps} props - The properties for the component.
 * @returns {React.ReactElement} A card displaying learning track information.
 */
export function LearningTrackCard({
  title,
  description,
  icon: Icon,
  progress,
  curriculumId,
}: LearningTrackCardProps) {
  return (
    <Card className="flex flex-col h-full hover:shadow-primary/10 hover:shadow-lg transition-shadow duration-300 border-2 border-transparent hover:border-primary/20">
      <CardHeader className="flex-row items-center gap-4">
        {/* Icon for the learning track */}
        <div className="p-3 rounded-lg bg-primary/10 text-primary">
          <Icon className="w-6 h-6" />
        </div>
        <CardTitle className="font-headline text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        {/* Description of the track */}
        <p className="text-muted-foreground">{description}</p>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-4">
        {/* Progress bar for the track */}
        <div className="w-full">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-muted-foreground">Progress</span>
            <span className="text-sm font-bold text-primary">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
        {/* Button to navigate to the learning page for this track */}
        <Button asChild className="w-full">
          <Link href={`/learn/${curriculumId}`}>Start Learning</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
