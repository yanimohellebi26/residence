import React, { useState } from 'react';
import { Trophy, Star, Heart, Calendar, MessageSquare, Medal, Crown, Award } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

export function LeaderboardScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  const categories = [
    {
      id: 'organizer',
      name: 'Meilleurs organisateurs',
      icon: Calendar,
      color: 'bg-blue-500',
      description: 'Basé sur le nombre d\'événements organisés',
    },
    {
      id: 'participant',
      name: 'Plus actifs',
      icon: Star,
      color: 'bg-green-500',
      description: 'Basé sur la participation aux événements',
    },
    {
      id: 'helpful',
      name: 'Plus serviables',
      icon: Heart,
      color: 'bg-red-500',
      description: 'Basé sur l\'aide apportée aux autres',
    },
    {
      id: 'social',
      name: 'Plus sociaux',
      icon: MessageSquare,
      color: 'bg-purple-500',
      description: 'Basé sur l\'activité sur le forum',
    },
  ];

  const leaderboards = {
    organizer: [
      {
        rank: 1,
        name: 'Julie Dupont',
        avatar: 'https://images.unsplash.com/photo-1568880893176-fb2bdab44e41?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwcHJvZmlsZSUyMHBob3RvfGVufDF8fHx8MTc1OTA0NzI4OHww&ixlib=rb-4.1.0&q=80&w=1080',
        floor: 'Étage 3',
        score: 12,
        badge: 'Organisatrice du mois',
        progress: 100,
      },
      {
        rank: 2,
        name: 'Thomas Martin',
        avatar: null,
        floor: 'Étage 2',
        score: 8,
        badge: null,
        progress: 67,
      },
      {
        rank: 3,
        name: 'Sophie Chen',
        avatar: null,
        floor: 'Étage 3',
        score: 6,
        badge: null,
        progress: 50,
      },
      {
        rank: 4,
        name: 'Alex Moreau',
        avatar: null,
        floor: 'Étage 1',
        score: 4,
        badge: null,
        progress: 33,
      },
      {
        rank: 5,
        name: 'Marie Dubois',
        avatar: null,
        floor: 'Étage 2',
        score: 3,
        badge: null,
        progress: 25,
      },
    ],
    participant: [
      {
        rank: 1,
        name: 'Alex Moreau',
        avatar: null,
        floor: 'Étage 1',
        score: 28,
        badge: 'Participant du mois',
        progress: 100,
      },
      {
        rank: 2,
        name: 'Sophie Chen',
        avatar: null,
        floor: 'Étage 3',
        score: 25,
        badge: null,
        progress: 89,
      },
      {
        rank: 3,
        name: 'Julie Dupont',
        avatar: 'https://images.unsplash.com/photo-1568880893176-fb2bdab44e41?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwcHJvZmlsZSUyMHBob3RvfGVufDF8fHx8MTc1OTA0NzI4OHww&ixlib=rb-4.1.0&q=80&w=1080',
        floor: 'Étage 3',
        score: 23,
        badge: null,
        progress: 82,
      },
      {
        rank: 4,
        name: 'Thomas Martin',
        avatar: null,
        floor: 'Étage 2',
        score: 20,
        badge: null,
        progress: 71,
      },
      {
        rank: 5,
        name: 'Marie Dubois',
        avatar: null,
        floor: 'Étage 2',
        score: 18,
        badge: null,
        progress: 64,
      },
    ],
    helpful: [
      {
        rank: 1,
        name: 'Thomas Martin',
        avatar: null,
        floor: 'Étage 2',
        score: 45,
        badge: 'Voisin serviable',
        progress: 100,
      },
      {
        rank: 2,
        name: 'Julie Dupont',
        avatar: 'https://images.unsplash.com/photo-1568880893176-fb2bdab44e41?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwcHJvZmlsZSUyMHBob3RvfGVufDF8fHx8MTc1OTA0NzI4OHww&ixlib=rb-4.1.0&q=80&w=1080',
        floor: 'Étage 3',
        score: 42,
        badge: null,
        progress: 93,
      },
      {
        rank: 3,
        name: 'Marie Dubois',
        avatar: null,
        floor: 'Étage 2',
        score: 38,
        badge: null,
        progress: 84,
      },
      {
        rank: 4,
        name: 'Sophie Chen',
        avatar: null,
        floor: 'Étage 3',
        score: 35,
        badge: null,
        progress: 78,
      },
      {
        rank: 5,
        name: 'Alex Moreau',
        avatar: null,
        floor: 'Étage 1',
        score: 32,
        badge: null,
        progress: 71,
      },
    ],
    social: [
      {
        rank: 1,
        name: 'Sophie Chen',
        avatar: null,
        floor: 'Étage 3',
        score: 156,
        badge: 'Bavarde du mois',
        progress: 100,
      },
      {
        rank: 2,
        name: 'Alex Moreau',
        avatar: null,
        floor: 'Étage 1',
        score: 142,
        badge: null,
        progress: 91,
      },
      {
        rank: 3,
        name: 'Julie Dupont',
        avatar: 'https://images.unsplash.com/photo-1568880893176-fb2bdab44e41?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwcHJvZmlsZSUyMHBob3RvfGVufDF8fHx8MTc1OTA0NzI4OHww&ixlib=rb-4.1.0&q=80&w=1080',
        floor: 'Étage 3',
        score: 138,
        badge: null,
        progress: 88,
      },
      {
        rank: 4,
        name: 'Thomas Martin',
        avatar: null,
        floor: 'Étage 2',
        score: 125,
        badge: null,
        progress: 80,
      },
      {
        rank: 5,
        name: 'Marie Dubois',
        avatar: null,
        floor: 'Étage 2',
        score: 118,
        badge: null,
        progress: 76,
      },
    ],
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />;
      case 3:
        return <Award className="w-5 h-5 text-orange-500" />;
      default:
        return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-gray-500">#{rank}</span>;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-200 dark:border-yellow-800';
      case 2:
        return 'bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-800 dark:to-slate-800 border-gray-200 dark:border-gray-700';
      case 3:
        return 'bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border-orange-200 dark:border-orange-800';
      default:
        return 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700';
    }
  };

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trophy className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Classements
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Découvrez les résidents les plus actifs de la communauté
        </p>
      </div>

      {/* Period Selection */}
      <div className="flex justify-center">
        <div className="flex space-x-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
          {[
            { id: 'week', name: 'Semaine' },
            { id: 'month', name: 'Mois' },
            { id: 'year', name: 'Année' },
          ].map((period) => (
            <Button
              key={period.id}
              variant={selectedPeriod === period.id ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setSelectedPeriod(period.id)}
              className={selectedPeriod === period.id ? 'bg-white dark:bg-gray-700 shadow-sm' : ''}
            >
              {period.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Categories */}
      <Tabs defaultValue="organizer" className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <TabsTrigger key={category.id} value={category.id} className="flex items-center space-x-1">
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{category.name.split(' ')[1] || category.name}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {categories.map((category) => (
          <TabsContent key={category.id} value={category.id} className="space-y-4">
            {/* Category Header */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 ${category.color} rounded-lg`}>
                    <category.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {category.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {category.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Leaderboard */}
            <div className="space-y-3">
              {leaderboards[category.id as keyof typeof leaderboards].map((user) => (
                <Card key={user.name} className={`${getRankColor(user.rank)} transition-all hover:shadow-md`}>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-4">
                      {/* Rank */}
                      <div className="flex-shrink-0">
                        {getRankIcon(user.rank)}
                      </div>

                      {/* Avatar */}
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={user.avatar || undefined} />
                        <AvatarFallback>
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>

                      {/* User Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                            {user.name}
                          </h3>
                          <Badge variant="outline" className="text-xs">
                            {user.floor}
                          </Badge>
                          {user.badge && (
                            <Badge className="text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                              🏆 {user.badge}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <div className="flex-1">
                            <Progress value={user.progress} className="h-2" />
                          </div>
                          <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            {user.score} pts
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Your Rank */}
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
              <CardContent className="p-4">
                <div className="text-center">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    Votre position
                  </h3>
                  <div className="flex items-center justify-center space-x-4">
                    <div className="text-2xl font-bold text-blue-600">#8</div>
                    <div className="text-gray-600 dark:text-gray-300">
                      avec 15 points
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                    Plus que 3 points pour atteindre la 7ème place !
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* Rewards Info */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
        <CardContent className="p-4 text-center">
          <Trophy className="w-8 h-8 text-purple-600 dark:text-purple-400 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
            Récompenses mensuelles
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Les champions de chaque catégorie reçoivent un badge spécial et des avantages exclusifs !
          </p>
        </CardContent>
      </Card>
    </div>
  );
}