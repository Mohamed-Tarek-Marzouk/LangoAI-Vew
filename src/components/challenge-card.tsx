/**
 * @fileOverview This component renders a single challenge card.
 * It displays the challenge's details, including its icon, title,
 * description, rewards, and the user's current progress towards the goal.
 */

import { Coins, Star, Trophy, Target, BrainCircuit, CalendarDays, BookOpen } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import type { Challenge } from '@/lib/curriculum/types';

// Map challenge IDs to specific icons
const challengeIcons: { [key: string]: React.ElementType } = {
    'first_lesson_of_day': Target,
    'quiz_ace': BrainCircuit,
    'dedicated_learner': BookOpen,
    'vocabulary_builder': Star,
    'grammar_guru': Trophy,
    'consistent_learner': CalendarDays,
    'default': Star, // Fallback icon
};


/**
 * The main card component that visually represents a single challenge.
 * It shows the user's progress and the rewards for completion.
 */
export function ChallengeCard(props: Challenge & { progress: number }) {
  const { id, title, description, coinReward, progress, goal, category } = props;
  
  const Icon = challengeIcons[id] || challengeIcons.default;
  const isComplete = progress >= goal;
  const progressPercent = Math.min((progress / goal) * 100, 100);

  return (
    <Card className={`transition-all ${isComplete ? 'bg-success/10 border-success/30' : 'hover:border-primary/20'}`}>
      <CardHeader className="flex-row items-start gap-4 space-y-0">
        <div className={`p-3 rounded-lg ${isComplete ? 'bg-success/20 text-success' : 'bg-primary/10 text-primary'}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <CardTitle className="font-headline text-lg">{title}</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="w-full">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-muted-foreground">
              Progress: {progress} / {goal}
            </span>
            {isComplete && <Badge variant="default" className="bg-success hover:bg-success/90">Completed</Badge>}
          </div>
          <Progress value={progressPercent} className="h-2" />
        </div>
      </CardContent>
      <CardFooter>
        <div className="flex items-center gap-4 text-sm font-semibold">
          {coinReward > 0 && (
            <span className="flex items-center gap-1.5 text-[hsl(var(--chart-2))]">
              <Coins className="w-4 h-4" /> +{coinReward} Coins
            </span>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
