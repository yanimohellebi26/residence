import React from 'react';
import { Plus, Pin, Calendar, MessageSquare, Users, ArrowRight, Camera, Trophy } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function HomeScreen() {
  return (
    <div className="p-4 space-y-6">
      {/* Annonce épinglée */}
      <Card className="bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 border-orange-200 dark:border-orange-800">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Pin className="w-4 h-4 text-orange-600" />
              <Badge variant="secondary" className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                Épinglé
              </Badge>
            </div>
            <span className="text-sm text-gray-500">Il y a 2h</span>
          </div>
          <CardTitle className="text-lg text-orange-900 dark:text-orange-100">
            🚨 Coupure d'eau prévue demain
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 dark:text-gray-300">
            Une coupure d'eau est prévue demain de 9h à 12h pour maintenance. Pensez à faire vos réserves !
          </p>
        </CardContent>
      </Card>

      {/* Prochains événements */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <span>Prochains événements</span>
            </CardTitle>
            <Button variant="ghost" size="sm">
              Voir tout
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start space-x-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1517457373958-b7bdd4587205?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwcGFydHklMjBldmVudHxlbnwxfHx8fDE3NTkxNjIzNjZ8MA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Soirée jeux"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 dark:text-white">Soirée jeux de société</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Aujourd'hui • 20h00 • Salon commun</p>
              <div className="flex items-center space-x-2 mt-2">
                <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                  12 participants
                </Badge>
                <Badge variant="outline">🔵 Intéressé</Badge>
              </div>
            </div>
          </div>

          <div className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex-shrink-0 w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
              <span className="text-lg">🏃‍♂️</span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 dark:text-white">Course matinale</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Demain • 8h00 • Parc de la résidence</p>
              <div className="flex items-center space-x-2 mt-2">
                <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                  5 participants
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Forum actif */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-green-600" />
              <span>Discussions actives</span>
            </CardTitle>
            <Button variant="ghost" size="sm">
              Voir tout
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start space-x-3">
            <Avatar className="w-8 h-8">
              <AvatarImage src="https://images.unsplash.com/photo-1568880893176-fb2bdab44e41?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwcHJvZmlsZSUyMHBob3RvfGVufDF8fHx8MTc1OTA0NzI4OHww&ixlib=rb-4.1.0&q=80&w=1080" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <span className="font-medium text-sm text-gray-900 dark:text-white">Julie Dupont</span>
                <Badge variant="outline" className="text-xs">Étage 3</Badge>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                Quelqu'un aurait une rallonge à me prêter ? 🙏
              </p>
              <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                <span>Salon général</span>
                <span>•</span>
                <span>Il y a 15 min</span>
                <span>•</span>
                <span>3 réponses</span>
              </div>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Avatar className="w-8 h-8">
              <AvatarFallback>MA</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <span className="font-medium text-sm text-gray-900 dark:text-white">Marc Antoine</span>
                <Badge variant="outline" className="text-xs">Étage 1</Badge>
                <Badge className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">Modérateur</Badge>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                N'oubliez pas le ménage des parties communes cette semaine !
              </p>
              <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                <span>Salon général</span>
                <span>•</span>
                <span>Il y a 1h</span>
                <span>•</span>
                <span>8 réponses</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Résidents connectés */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-purple-600" />
            <span>Résidents actifs</span>
            <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
              23 en ligne
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-3">
            <div className="flex -space-x-2">
              <Avatar className="w-8 h-8 border-2 border-white dark:border-gray-800">
                <AvatarImage src="https://images.unsplash.com/photo-1568880893176-fb2bdab44e41?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwcHJvZmlsZSUyMHBob3RvfGVufDF8fHx8MTc1OTA0NzI4OHww&ixlib=rb-4.1.0&q=80&w=1080" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <Avatar className="w-8 h-8 border-2 border-white dark:border-gray-800">
                <AvatarFallback>MA</AvatarFallback>
              </Avatar>
              <Avatar className="w-8 h-8 border-2 border-white dark:border-gray-800">
                <AvatarFallback>SP</AvatarFallback>
              </Avatar>
              <Avatar className="w-8 h-8 border-2 border-white dark:border-gray-800">
                <AvatarFallback>LM</AvatarFallback>
              </Avatar>
              <Avatar className="w-8 h-8 border-2 border-white dark:border-gray-800 bg-gray-200 dark:bg-gray-700">
                <span className="text-xs">+19</span>
              </Avatar>
            </div>
            <span className="text-sm text-gray-600 dark:text-gray-300">
              et 19 autres résidents sont en ligne
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Actions rapides */}
      <div className="grid grid-cols-2 gap-4">
        <Button className="h-auto p-4 flex flex-col items-center space-y-2 bg-blue-600 hover:bg-blue-700">
          <Plus className="w-6 h-6" />
          <span>Créer un événement</span>
        </Button>
        
        <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
          <MessageSquare className="w-6 h-6" />
          <span>Nouvelle annonce</span>
        </Button>
      </div>

      {/* Navigation vers autres sections */}
      <div className="grid grid-cols-2 gap-4">
        <Button 
          variant="outline" 
          className="h-auto p-4 flex flex-col items-center space-y-2"
          onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'photos' }))}
        >
          <Camera className="w-6 h-6" />
          <span>Mur de photos</span>
        </Button>
        
        <Button 
          variant="outline" 
          className="h-auto p-4 flex flex-col items-center space-y-2"
          onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'leaderboard' }))}
        >
          <Trophy className="w-6 h-6" />
          <span>Classements</span>
        </Button>
      </div>
    </div>
  );
}