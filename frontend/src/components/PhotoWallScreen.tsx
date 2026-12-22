import React, { useState } from 'react';
import { Camera, Heart, MessageCircle, Share, Plus, Filter, Calendar } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Dialog, DialogContent, DialogTrigger } from './ui/dialog';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { demoDay, formatDay } from '../utils/demoDates';

export function PhotoWallScreen() {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');

  const photos = [
    {
      id: '1',
      url: 'https://images.unsplash.com/photo-1758270705902-f50dde4add9f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwZ3JvdXAlMjBwaG90byUyMG1lbW9yaWVzfGVufDF8fHx8MTc1OTE2MjY2Nnww&ixlib=rb-4.1.0&q=80&w=1080',
      caption: 'Soirée jeux de société ! Une ambiance de folie 🎲🎉',
      author: 'Julie Dupont',
      authorAvatar: 'https://images.unsplash.com/photo-1568880893176-fb2bdab44e41?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwcHJvZmlsZSUyMHBob3RvfGVufDF8fHx8MTc1OTA0NzI4OHww&ixlib=rb-4.1.0&q=80&w=1080',
      date: demoDay(-7),
      event: 'Soirée jeux de société',
      likes: 24,
      comments: 8,
      tags: ['soirée', 'jeux', 'fun'],
    },
    {
      id: '2',
      url: 'https://images.unsplash.com/photo-1758270703761-9943411ec6d7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHx1bml2ZXJzaXR5JTIwc3R1ZGVudHMlMjB0b2dldGhlcnxlbnwxfHx8fDE3NTkxNjI2NzN8MA&ixlib=rb-4.1.0&q=80&w=1080',
      caption: 'Projet de groupe réussi ! 🎓💻',
      author: 'Thomas Martin',
      authorAvatar: null,
      date: demoDay(-8),
      event: null,
      likes: 18,
      comments: 5,
      tags: ['études', 'projet', 'réussite'],
    },
    {
      id: '3',
      url: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwcGFydHklMjBldmVudHxlbnwxfHx8fDE3NTkxNjIzNjZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
      caption: 'Concert en plein air avec les autres résidences 🎶',
      author: 'Sophie Chen',
      authorAvatar: null,
      date: demoDay(-9),
      event: 'Concert du campus',
      likes: 15,
      comments: 3,
      tags: ['concert', 'campus', 'musique'],
    },
    {
      id: '4',
      url: 'https://images.unsplash.com/photo-1651093791347-4898d49c573a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwcmVzaWRlbmNlJTIwYnVpbGRpbmclMjBleHRlcmlvcnxlbnwxfHx8fDE3NTkxNjIzNDV8MA&ixlib=rb-4.1.0&q=80&w=1080',
      caption: 'Notre belle résidence sous le soleil ☀️🏠',
      author: 'Alex Moreau',
      authorAvatar: null,
      date: demoDay(-10),
      event: null,
      likes: 32,
      comments: 12,
      tags: ['résidence', 'architecture', 'soleil'],
    },
  ];

  const filters = [
    { id: 'all', name: 'Toutes', count: photos.length },
    { id: 'events', name: 'Événements', count: 2 },
    { id: 'daily', name: 'Quotidien', count: 2 },
  ];

  const filteredPhotos = filter === 'all' 
    ? photos 
    : filter === 'events'
    ? photos.filter(photo => photo.event)
    : photos.filter(photo => !photo.event);

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Mur de photos</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Partagez vos plus beaux souvenirs
          </p>
        </div>
        <Button size="sm">
          <Plus className="w-4 h-4 mr-2" />
          Ajouter
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        <Filter className="w-4 h-4 text-gray-500 flex-shrink-0" />
        {filters.map((filterOption) => (
          <Button
            key={filterOption.id}
            variant={filter === filterOption.id ? 'default' : 'outline'}
            size="sm"
            className="whitespace-nowrap"
            onClick={() => setFilter(filterOption.id)}
          >
            {filterOption.name} ({filterOption.count})
          </Button>
        ))}
      </div>

      {/* Photo Grid */}
      <div className="grid grid-cols-2 gap-3">
        {filteredPhotos.map((photo) => (
          <Dialog key={photo.id}>
            <DialogTrigger asChild>
              <div className="cursor-pointer hover:shadow-lg transition-shadow rounded-lg overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                <div className="relative aspect-square">
                  <ImageWithFallback
                    src={photo.url}
                    alt={photo.caption}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  
                  {/* Quick stats */}
                  <div className="absolute bottom-2 left-2 right-2">
                    <div className="flex items-center justify-between text-white text-sm">
                      <div className="flex items-center space-x-2">
                        <span className="flex items-center space-x-1">
                          <Heart className="w-4 h-4" />
                          <span>{photo.likes}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <MessageCircle className="w-4 h-4" />
                          <span>{photo.comments}</span>
                        </span>
                      </div>
                      {photo.event && (
                        <Badge className="bg-blue-600 text-white text-xs">
                          Événement
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </DialogTrigger>
            
            <DialogContent className="max-w-md p-0">
              <div className="relative">
                <ImageWithFallback
                  src={photo.url}
                  alt={photo.caption}
                  className="w-full aspect-square object-cover rounded-t-lg"
                />
              </div>
              
              <div className="p-4 space-y-4">
                {/* Author */}
                <div className="flex items-center space-x-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={photo.authorAvatar || undefined} />
                    <AvatarFallback>
                      {photo.author.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {photo.author}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center space-x-2">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDay(photo.date)}</span>
                    </div>
                  </div>
                </div>

                {/* Caption */}
                <p className="text-gray-700 dark:text-gray-300">
                  {photo.caption}
                </p>

                {/* Event tag */}
                {photo.event && (
                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                    📅 {photo.event}
                  </Badge>
                )}

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {photo.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      #{tag}
                    </Badge>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center space-x-4">
                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                      <Heart className="w-4 h-4 mr-1" />
                      {photo.likes}
                    </Button>
                    <Button variant="ghost" size="sm">
                      <MessageCircle className="w-4 h-4 mr-1" />
                      {photo.comments}
                    </Button>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Share className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        ))}
      </div>

      {/* Upload hint */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
        <CardContent className="p-4 text-center">
          <Camera className="w-8 h-8 text-purple-600 dark:text-purple-400 mx-auto mb-2" />
          <h3 className="font-medium text-gray-900 dark:text-white mb-1">
            Partagez vos moments
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
            Immortalisez les meilleurs souvenirs de la résidence
          </p>
          <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
            <Plus className="w-4 h-4 mr-2" />
            Ajouter une photo
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}