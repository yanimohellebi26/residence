import React from 'react';
import { Eye } from 'lucide-react';
import { Button } from './ui/button';
import { useAuth } from '../contexts/AuthContext';

export function VisitorBanner() {
  const { isVisitor, exitVisitorMode } = useAuth();

  if (!isVisitor) return null;

  return (
    <div
      role="region"
      aria-label="Mode visiteur"
      className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800"
    >
      <p className="flex items-center gap-2 text-sm text-blue-900 dark:text-blue-100">
        <Eye className="w-4 h-4" />
        Mode visiteur : données de démonstration
      </p>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => exitVisitorMode('signup')}>
          Créer un compte
        </Button>
        <Button size="sm" variant="ghost" onClick={() => exitVisitorMode('login')}>
          Quitter
        </Button>
      </div>
    </div>
  );
}
