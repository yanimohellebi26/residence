import React, { useState } from 'react';
import { Pin, Clock, User, Filter, Plus, Tag, Globe } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { demoDay, formatDay } from '../utils/demoDates';

export function AnnouncementsScreen() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const announcements = [
    {
      id: '1',
      title: '🚨 Coupure d\'eau prévue demain',
      content: 'Une coupure d\'eau est prévue demain de 9h à 12h pour maintenance. Pensez à faire vos réserves d\'eau pour la matinée !',
      author: 'Marc Antoine',
      authorRole: 'Modérateur',
      date: demoDay(0),
      time: 'Il y a 2h',
      isPinned: true,
      category: 'Important',
      image: null,
      likes: 12,
      comments: 3,
    },
    {
      id: '2',
      title: 'Nouvelle machine à café au RDC',
      content: 'Une nouvelle machine à café a été installée dans la salle commune du rez-de-chaussée. Elle fonctionne avec des pièces de 1€ et 2€.',
      author: 'Julie Dupont',
      authorRole: 'Résidente',
      date: demoDay(-1),
      time: '10:15',
      isPinned: false,
      category: 'Info',
      image: null,
      likes: 8,
      comments: 5,
    },
    {
      id: '3',
      title: 'Vente - iPhone 13 en excellent état',
      content: 'Je vends mon iPhone 13 (128 Go, bleu) en excellent état. Acheté il y a 8 mois, toujours sous garantie. Prix : 650€ négociable.',
      author: 'Thomas Martin',
      authorRole: 'Résidente',
      date: demoDay(-2),
      time: '19:45',
      isPinned: false,
      category: 'Vente',
      image: null,
      likes: 4,
      comments: 8,
    },
    {
      id: '4',
      title: 'Recherche colocataire pour l\'été',
      content: 'Salut ! Je cherche quelqu\'un pour partager un appartement 2 pièces près du campus cet été (juillet-août). 400€/mois charges comprises.',
      author: 'Sophie Chen',
      authorRole: 'Résidente',
      date: demoDay(-2),
      time: '16:20',
      isPinned: false,
      category: 'Logement',
      image: null,
      likes: 6,
      comments: 12,
    },
  ];

  const interResidenceAnnouncements = [
    {
      id: '5',
      title: 'Concert gratuit au campus demain soir',
      content: 'Concert gratuit organisé par le BDE dans l\'amphithéâtre principal. Groupe de rock local + DJ set. Entrée libre sur présentation de la carte étudiante.',
      author: 'BDE Campus',
      residence: 'Résidence Ouest',
      date: demoDay(0),
      time: 'Il y a 3h',
      category: 'Événement',
      likes: 45,
      comments: 23,
    },
    {
      id: '6',
      title: 'Covoiturage Paris - Retours week-end',
      content: 'Organisé un covoiturage régulier Paris ↔ Campus tous les week-ends. 4 places disponibles, 25€ l\'aller-retour. Contact en MP !',
      author: 'Alex Moreau',
      residence: 'Résidence Nord',
      date: demoDay(-2),
      time: '20:30',
      category: 'Transport',
      likes: 18,
      comments: 15,
    },
  ];

  const categories = [
    { id: 'all', name: 'Tout', count: announcements.length },
    { id: 'important', name: 'Important', count: 1 },
    { id: 'info', name: 'Info', count: 1 },
    { id: 'vente', name: 'Vente', count: 1 },
    { id: 'logement', name: 'Logement', count: 1 },
  ];

  const filteredAnnouncements = selectedCategory === 'all' 
    ? announcements 
    : announcements.filter(ann => ann.category.toLowerCase() === selectedCategory);

  const AnnouncementCard = ({ announcement, isInterResidence = false }: { announcement: any, isInterResidence?: boolean }) => (
    <Card className={`${announcement.isPinned ? 'border-orange-200 bg-orange-50 dark:bg-orange-900/10' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
            {announcement.isPinned && <Pin className="w-4 h-4 text-orange-600" />}
            {announcement.isPinned && (
              <Badge variant="secondary" className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                Épinglé
              </Badge>
            )}
            <Badge 
              variant="outline" 
              className={`${
                announcement.category === 'Important' 
                  ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border-red-200'
                  : announcement.category === 'Info'
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 border-blue-200'
                  : announcement.category === 'Vente'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border-green-200'
                  : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 border-purple-200'
              }`}
            >
              <Tag className="w-3 h-3 mr-1" />
              {announcement.category}
            </Badge>
            {isInterResidence && (
              <Badge variant="outline" className="bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200">
                <Globe className="w-3 h-3 mr-1" />
                {announcement.residence}
              </Badge>
            )}
          </div>
          <span className="text-sm text-gray-500">{announcement.time}</span>
        </div>
        <CardTitle className={`text-lg ${announcement.isPinned ? 'text-orange-900 dark:text-orange-100' : ''}`}>
          {announcement.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          {announcement.content}
        </p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="w-8 h-8">
              <AvatarFallback>
                {announcement.author.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {announcement.author}
                </span>
                {announcement.authorRole === 'Modérateur' && (
                  <Badge className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                    Modérateur
                  </Badge>
                )}
              </div>
              <span className="text-xs text-gray-500">{formatDay(announcement.date)}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>❤️ {announcement.likes}</span>
            <span>💬 {announcement.comments}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-4">
      <Tabs defaultValue="residence" className="w-full">
        <div className="flex items-center justify-between mb-4">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="residence">Résidence</TabsTrigger>
            <TabsTrigger value="inter">Inter-résidences</TabsTrigger>
          </TabsList>
          
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle annonce
          </Button>
        </div>

        <TabsContent value="residence" className="space-y-4">
          {/* Categories Filter */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-2">
            <Filter className="w-4 h-4 text-gray-500 flex-shrink-0" />
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? 'default' : 'outline'}
                size="sm"
                className="whitespace-nowrap"
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.name} ({category.count})
              </Button>
            ))}
          </div>

          {/* Announcements */}
          <div className="space-y-4">
            {filteredAnnouncements.map((announcement) => (
              <AnnouncementCard 
                key={announcement.id} 
                announcement={announcement} 
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="inter" className="space-y-4">
          <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                  <Globe className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">Réseau inter-résidences</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Connecté avec 4 autres résidences (240 étudiants)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {interResidenceAnnouncements.map((announcement) => (
              <AnnouncementCard 
                key={announcement.id} 
                announcement={announcement} 
                isInterResidence={true}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}