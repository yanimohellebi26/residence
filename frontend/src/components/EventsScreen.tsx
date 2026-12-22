import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Users, Plus, Filter, QrCode } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Calendar as CalendarComponent } from './ui/calendar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { demoDay, formatDay, isSameDay } from '../utils/demoDates';

export function EventsScreen() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [tab, setTab] = useState('list');

  const events = [
    {
      id: '1',
      title: 'Soirée jeux de société',
      description: 'Venez vous amuser autour de jeux de société dans une ambiance conviviale ! Apportez vos jeux préférés.',
      date: demoDay(0),
      time: '20:00',
      location: 'Salon commun',
      image: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwcGFydHklMjBldmVudHxlbnwxfHx8fDE3NTkxNjIzNjZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
      organizer: 'Marie Dubois',
      category: 'Social',
      participants: {
        interested: 8,
        maybe: 5,
        going: 12,
      },
      userStatus: 'interested',
    },
    {
      id: '2',
      title: 'Course matinale',
      description: 'Réveil en douceur avec une course dans le parc. Tous niveaux acceptés !',
      date: demoDay(1),
      time: '08:00',
      location: 'Parc de la résidence',
      image: null,
      organizer: 'Thomas Martin',
      category: 'Sport',
      participants: {
        interested: 3,
        maybe: 2,
        going: 5,
      },
      userStatus: null,
    },
    {
      id: '3',
      title: 'Soirée cinéma',
      description: 'Projection du dernier film Marvel sur grand écran avec pop-corn !',
      date: demoDay(3),
      time: '21:00',
      location: 'Salle commune',
      image: null,
      organizer: 'Alex Chen',
      category: 'Culture',
      participants: {
        interested: 15,
        maybe: 8,
        going: 22,
      },
      userStatus: 'going',
    },
  ];

  const getParticipationButton = (status: string | null) => {
    const buttons = [
      {
        id: 'interested',
        label: 'Intéressé',
        color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
        activeColor: 'bg-blue-600 text-white',
        icon: '🔵',
      },
      {
        id: 'maybe',
        label: 'Je pourrai venir',
        color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
        activeColor: 'bg-yellow-600 text-white',
        icon: '🟡',
      },
      {
        id: 'going',
        label: 'J\'y serai',
        color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
        activeColor: 'bg-green-600 text-white',
        icon: '🟢',
      },
    ];

    return (
      <div className="flex flex-wrap gap-2">
        {buttons.map((button) => (
          <Button
            key={button.id}
            variant={status === button.id ? 'default' : 'outline'}
            size="sm"
            className={status === button.id ? button.activeColor : ''}
          >
            {button.icon} {button.label}
          </Button>
        ))}
      </div>
    );
  };

  const eventsOnSelectedDate = selectedDate
    ? events.filter((event) => isSameDay(event.date, selectedDate))
    : [];

  if (selectedEvent) {
    const event = events.find(e => e.id === selectedEvent);
    if (!event) return null;

    return (
      <div className="h-full overflow-y-auto">
        {/* Event Header */}
        <div className="relative">
          {event.image ? (
            <ImageWithFallback
              src={event.image}
              alt={event.title}
              className="w-full h-48 object-cover"
            />
          ) : (
            <div className="w-full h-48 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Calendar className="w-16 h-16 text-white" />
            </div>
          )}
          <Button
            variant="outline"
            size="sm"
            className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm"
            onClick={() => setSelectedEvent(null)}
          >
            ← Retour
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm"
          >
            <QrCode className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-4 space-y-6">
          {/* Event Info */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                {event.category}
              </Badge>
              <span className="text-sm text-gray-500">{formatDay(event.date)}</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {event.title}
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              {event.description}
            </p>
          </div>

          {/* Event Details */}
          <div className="space-y-3">
            <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-300">
              <Clock className="w-5 h-5" />
              <span>{event.time}</span>
            </div>
            <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-300">
              <MapPin className="w-5 h-5" />
              <span>{event.location}</span>
            </div>
            <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-300">
              <Users className="w-5 h-5" />
              <span>Organisé par {event.organizer}</span>
            </div>
          </div>

          {/* Participation */}
          <Card>
            <CardHeader>
              <CardTitle>Votre participation</CardTitle>
            </CardHeader>
            <CardContent>
              {getParticipationButton(event.userStatus)}
            </CardContent>
          </Card>

          {/* Participants Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Participants</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">{event.participants.interested}</div>
                  <div className="text-sm text-gray-500">Intéressés</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-yellow-600">{event.participants.maybe}</div>
                  <div className="text-sm text-gray-500">Peut-être</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{event.participants.going}</div>
                  <div className="text-sm text-gray-500">Confirmés</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* QR Code */}
          <Card>
            <CardHeader>
              <CardTitle>Entrée à l'événement</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="w-32 h-32 mx-auto bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center mb-4">
                <QrCode className="w-16 h-16 text-gray-400" />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Présentez ce QR code à l'entrée de l'événement
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <div className="flex items-center justify-between mb-4">
          <TabsList className="grid w-full max-w-xs grid-cols-2">
            <TabsTrigger value="list">Liste</TabsTrigger>
            <TabsTrigger value="calendar">Calendrier</TabsTrigger>
          </TabsList>
          
          <div className="flex space-x-2">
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4" />
            </Button>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Événement
            </Button>
          </div>
        </div>

        <TabsContent value="list" className="space-y-4">
          {events.map((event) => (
            <Card 
              key={event.id} 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedEvent(event.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden">
                    {event.image ? (
                      <ImageWithFallback
                        src={event.image}
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                        <Calendar className="w-8 h-8 text-white" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                        {event.category}
                      </Badge>
                      <span className="text-sm text-gray-500">{formatDay(event.date)}</span>
                    </div>
                    
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                      {event.title}
                    </h3>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400 mb-2">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{event.time}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4" />
                        <span>{event.location}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          {event.participants.going + event.participants.maybe + event.participants.interested} participants
                        </span>
                        {event.userStatus && (
                          <Badge variant="outline" className="text-xs">
                            {event.userStatus === 'interested' && '🔵 Intéressé'}
                            {event.userStatus === 'maybe' && '🟡 Peut-être'}
                            {event.userStatus === 'going' && '🟢 Confirmé'}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="calendar" className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <CalendarComponent
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="rounded-md border w-full"
              />
            </CardContent>
          </Card>
          
          {selectedDate && (
            <Card>
              <CardHeader>
                <CardTitle>
                  Événements du {selectedDate.toLocaleDateString('fr-FR')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {eventsOnSelectedDate.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400">
                    Aucun événement prévu pour cette date.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {eventsOnSelectedDate.map((event) => (
                      <Button
                        key={event.id}
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() => setSelectedEvent(event.id)}
                      >
                        {event.time} · {event.title}
                      </Button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}