import React, { useState } from 'react';
import { Edit, Share, Settings, Heart, Music, Gamepad2, Dumbbell, Camera, Star, Trophy, Instagram, MessageCircle, Phone, Linkedin } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Progress } from './ui/progress';
import { Separator } from './ui/separator';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { demoMonth } from '../utils/demoDates';

export function ProfileScreen() {
  const [isEditing, setIsEditing] = useState(false);

  const userProfile = {
    name: 'Julie Dupont',
    username: '@julie_dupont',
    bio: 'Étudiante en informatique 💻 Passionnée de musique et de voyages ✈️ Toujours partante pour une bonne soirée !',
    avatar: 'https://images.unsplash.com/photo-1568880893176-fb2bdab44e41?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwcHJvZmlsZSUyMHBob3RvfGVufDF8fHx8MTc1OTA0NzI4OHww&ixlib=rb-4.1.0&q=80&w=1080',
    floor: 'Étage 3',
    room: 'Chambre 34',
    joinDate: 'Septembre 2023',
    interests: [
      { id: 'music', name: 'Musique', icon: Music, color: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200' },
      { id: 'gaming', name: 'Jeux vidéo', icon: Gamepad2, color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' },
      { id: 'sport', name: 'Sport', icon: Dumbbell, color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
      { id: 'photo', name: 'Photo', icon: Camera, color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' },
    ],
    socialMedia: {
      instagram: '@julie.dpt',
      snapchat: 'julie_snap',
      linkedin: 'julie-dupont-dev',
      phone: '+33 6 12 34 56 78',
    },
    stats: {
      eventsOrganized: 5,
      eventsAttended: 23,
      messagesPosted: 156,
      helpfulVotes: 42,
    },
    achievements: [
      { name: 'Organisateur du mois', icon: Trophy, date: demoMonth(-1) },
      { name: 'Voisine serviable', icon: Heart, date: demoMonth(-2) },
      { name: 'Photographe officielle', icon: Camera, date: demoMonth(-3) },
    ],
    compatibleNeighbors: [
      { name: 'Thomas Martin', avatar: null, floor: 'Étage 2', compatibility: 85, commonInterests: ['Sport', 'Jeux vidéo'] },
      { name: 'Sophie Chen', avatar: null, floor: 'Étage 3', compatibility: 78, commonInterests: ['Photo', 'Musique'] },
      { name: 'Alex Moreau', avatar: null, floor: 'Étage 1', compatibility: 72, commonInterests: ['Musique', 'Sport'] },
    ],
  };

  return (
    <div className="p-4 space-y-6 pb-20">
      {/* Profile Header */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
        <CardContent className="p-6">
          <div className="flex items-start space-x-4">
            <div className="relative">
              <Avatar className="w-20 h-20">
                <AvatarImage src={userProfile.avatar} />
                <AvatarFallback className="text-lg">
                  {userProfile.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white dark:border-gray-800 flex items-center justify-center">
                <span className="text-xs text-white">✓</span>
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                {userProfile.name}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                {userProfile.username}
              </p>
              <div className="flex items-center space-x-2 mb-3">
                <Badge variant="outline">{userProfile.floor}</Badge>
                <Badge variant="outline">{userProfile.room}</Badge>
                <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                  Résidente
                </Badge>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                {userProfile.bio}
              </p>
            </div>
            
            <div className="flex flex-col space-y-2">
              <Button size="sm" onClick={() => setIsEditing(!isEditing)}>
                <Edit className="w-4 h-4 mr-2" />
                Modifier
              </Button>
              <Button variant="outline" size="sm">
                <Share className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Interests */}
      <Card>
        <CardHeader>
          <CardTitle>Centres d'intérêt</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {userProfile.interests.map((interest) => {
              const Icon = interest.icon;
              return (
                <div key={interest.id} className={`p-3 rounded-lg ${interest.color}`}>
                  <div className="flex items-center space-x-2">
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{interest.name}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Social Media */}
      <Card>
        <CardHeader>
          <CardTitle>Réseaux sociaux & Contact</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Instagram className="w-5 h-5 text-pink-600" />
              <span>Instagram</span>
            </div>
            <span className="text-gray-600 dark:text-gray-300">{userProfile.socialMedia.instagram}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <MessageCircle className="w-5 h-5 text-yellow-600" />
              <span>Snapchat</span>
            </div>
            <span className="text-gray-600 dark:text-gray-300">{userProfile.socialMedia.snapchat}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Linkedin className="w-5 h-5 text-blue-600" />
              <span>LinkedIn</span>
            </div>
            <span className="text-gray-600 dark:text-gray-300">{userProfile.socialMedia.linkedin}</span>
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Phone className="w-5 h-5 text-green-600" />
              <span>Téléphone</span>
            </div>
            <span className="text-gray-600 dark:text-gray-300">{userProfile.socialMedia.phone}</span>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Statistiques</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{userProfile.stats.eventsOrganized}</div>
              <div className="text-sm text-gray-500">Événements organisés</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{userProfile.stats.eventsAttended}</div>
              <div className="text-sm text-gray-500">Événements participés</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{userProfile.stats.messagesPosted}</div>
              <div className="text-sm text-gray-500">Messages postés</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{userProfile.stats.helpfulVotes}</div>
              <div className="text-sm text-gray-500">Votes utiles</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle>Récompenses</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {userProfile.achievements.map((achievement, index) => {
            const Icon = achievement.icon;
            return (
              <div key={index} className="flex items-center space-x-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                  <Icon className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {achievement.name}
                  </div>
                  <div className="text-sm text-gray-500">
                    {achievement.date}
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Compatible Neighbors */}
      <Card>
        <CardHeader>
          <CardTitle>Voisins compatibles</CardTitle>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Basé sur vos centres d'intérêt communs
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {userProfile.compatibleNeighbors.map((neighbor, index) => (
            <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Avatar className="w-10 h-10">
                <AvatarImage src={neighbor.avatar || undefined} />
                <AvatarFallback>
                  {neighbor.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-900 dark:text-white">
                    {neighbor.name}
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {neighbor.floor}
                  </Badge>
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Intérêts communs : {neighbor.commonInterests.join(', ')}
                </div>
                <div className="flex items-center space-x-2 mt-1">
                  <Progress value={neighbor.compatibility} className="flex-1 h-2" />
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                    {neighbor.compatibility}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Settings */}
      <Card>
        <CardContent className="p-4">
          <Button variant="outline" className="w-full justify-start">
            <Settings className="w-4 h-4 mr-2" />
            Paramètres et confidentialité
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}