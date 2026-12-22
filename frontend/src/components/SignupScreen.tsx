import React, { useState } from 'react';
import { Search, QrCode, Plus, Eye, EyeOff, Users, ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { useAuth } from '../contexts/AuthContext';

type SignupStep = 'residence' | 'profile' | 'validation';

interface SignupScreenProps {
  onSwitchToLogin?: () => void;
}

export function SignupScreen({ onSwitchToLogin }: SignupScreenProps) {
  const [currentStep, setCurrentStep] = useState<SignupStep>('residence');
  const [showPassword, setShowPassword] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResidence, setSelectedResidence] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    room: '',
    floor: '',
    bio: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { signUp } = useAuth();

  const handleSignup = async () => {
    setError('');
    setIsLoading(true);

    if (!formData.email || !formData.password || !formData.fullName) {
      setError('Veuillez remplir tous les champs obligatoires');
      setIsLoading(false);
      return;
    }

    try {
      const userData = {
        name: formData.fullName,
        room: formData.room,
        floor: formData.floor,
        bio: formData.bio,
        phone: formData.phone,
        residenceId: selectedResidence,
      };

      const { error } = await signUp(formData.email, formData.password, userData);
      if (error) {
        setError(error);
      } else {
        setCurrentStep('validation');
      }
    } catch (err) {
      setError('Erreur lors de l\'inscription');
    } finally {
      setIsLoading(false);
    }
  };

  const residences = [
    {
      id: '1',
      name: 'Résidence Les Pins',
      code: 'PINS2024',
      address: '123 Avenue des Étudiants',
      members: 54,
      moderators: ['Marc Antoine', 'Sophie Martin'],
    },
    {
      id: '2',
      name: 'Résidence du Campus',
      code: 'CAMPUS2024',
      address: '45 Rue Universitaire',
      members: 48,
      moderators: ['Julie Moreau'],
    },
    {
      id: '3',
      name: 'Résidence Ouest',
      code: 'OUEST2024',
      address: '78 Boulevard de l\'Ouest',
      members: 52,
      moderators: ['Thomas Chen', 'Alex Dubois'],
    },
  ];

  const filteredResidences = residences.filter(residence =>
    residence.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    residence.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (currentStep === 'validation') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
            </div>
            
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Inscription en attente
            </h2>
            
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Votre demande d'inscription à la <strong>Résidence Les Pins</strong> a été envoyée aux modérateurs.
            </p>
            
            <Alert className="mb-6 text-left">
              <AlertDescription>
                Vous recevrez une notification par email dès que votre inscription sera validée par un modérateur.
              </AlertDescription>
            </Alert>
            
            <div className="space-y-3 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center justify-between">
                <span>Résidence :</span>
                <span className="font-medium">Résidence Les Pins</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Modérateurs :</span>
                <span className="font-medium">Marc Antoine, Sophie Martin</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Statut :</span>
                <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                  En attente
                </Badge>
              </div>
            </div>
            
            <Button 
              variant="outline" 
              className="w-full mt-6"
              onClick={() => setCurrentStep('residence')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (currentStep === 'profile') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentStep('residence')}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-xl font-semibold ml-3">Créer votre profil</h1>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Informations personnelles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
                  <AlertDescription className="text-red-800 dark:text-red-200">
                    {error}
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email étudiant *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="votre.nom@univ-exemple.fr"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  required
                  disabled={isLoading}
                />
                <p className="text-xs text-gray-500">
                  Seules les adresses universitaires sont acceptées
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe *</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    required
                    disabled={isLoading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fullName">Nom complet *</Label>
                <Input
                  id="fullName"
                  placeholder="Julie Dupont"
                  value={formData.fullName}
                  onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="room">Numéro de chambre</Label>
                <Input
                  id="room"
                  placeholder="Chambre 34"
                  value={formData.room}
                  onChange={(e) => setFormData(prev => ({ ...prev, room: e.target.value }))}
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="floor">Étage</Label>
                <Input
                  id="floor"
                  placeholder="Étage 3"
                  value={formData.floor}
                  onChange={(e) => setFormData(prev => ({ ...prev, floor: e.target.value }))}
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Présentation (bio)</Label>
                <Textarea
                  id="bio"
                  placeholder="Parlez-nous de vous, vos passions, ce que vous étudiez..."
                  className="resize-none"
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone (optionnel)</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+33 6 12 34 56 78"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  disabled={isLoading}
                />
              </div>

              <Button 
                className="w-full"
                onClick={handleSignup}
                disabled={isLoading}
              >
                {isLoading ? 'Inscription...' : 'Finaliser l\'inscription'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Rejoindre une résidence
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Trouvez votre résidence pour commencer l'aventure communautaire
          </p>
        </div>

        {/* Search */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Search className="w-5 h-5" />
              <span>Rechercher une résidence</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Nom de la résidence ou code d'accès"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            
            <div className="flex space-x-2">
              <Button variant="outline" className="flex-1">
                <QrCode className="w-4 h-4 mr-2" />
                Scanner QR Code
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Residences List */}
        {!showCreateForm && (
          <div className="space-y-3 mb-6">
            {filteredResidences.map((residence) => (
              <Card 
                key={residence.id}
                className={`cursor-pointer transition-all ${
                  selectedResidence === residence.id 
                    ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                    : 'hover:shadow-md'
                }`}
                onClick={() => setSelectedResidence(residence.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {residence.name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                        {residence.address}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-300">
                        <div className="flex items-center space-x-1">
                          <Users className="w-4 h-4" />
                          <span>{residence.members} résidents</span>
                        </div>
                        <Badge variant="outline">
                          {residence.code}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        Modérateurs : {residence.moderators.join(', ')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Create New Residence */}
        {showCreateForm ? (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Créer une nouvelle résidence</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCreateForm(false)}
                >
                  ✕
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="residenceName">Nom de la résidence *</Label>
                <Input
                  id="residenceName"
                  placeholder="Résidence Les Chênes"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="residenceAddress">Adresse *</Label>
                <Input
                  id="residenceAddress"
                  placeholder="123 Rue des Étudiants"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="residenceCode">Code d'accès *</Label>
                <Input
                  id="residenceCode"
                  placeholder="CHENES2024"
                  required
                />
                <p className="text-xs text-gray-500">
                  Ce code permettra aux autres étudiants de rejoindre votre résidence
                </p>
              </div>

              <Alert>
                <AlertDescription>
                  En créant cette résidence, vous deviendrez automatiquement modérateur et recevrez un badge spécial.
                </AlertDescription>
              </Alert>

              <Button 
                className="w-full"
                onClick={() => setCurrentStep('profile')}
              >
                Créer et continuer
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <Button
              variant="outline"
              className="w-full mb-6"
              onClick={() => setShowCreateForm(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Créer une nouvelle résidence
            </Button>

            {selectedResidence && (
              <Button 
                className="w-full"
                onClick={() => setCurrentStep('profile')}
              >
                Rejoindre cette résidence
              </Button>
            )}
          </>
        )}

        {onSwitchToLogin && (
          <Button variant="ghost" className="w-full mt-4" onClick={onSwitchToLogin}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour à la connexion
          </Button>
        )}
      </div>
    </div>
  );
}