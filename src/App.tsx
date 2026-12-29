/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { AccueilView } from './components/AccueilView';
import { AdminDirectoryView } from './components/AdminDirectoryView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MobileBottomNav, TopHeader } from './components/NavigationChrome';
import { RegistrationFlow } from './components/RegistrationFlow';
import { loadAllRecords } from './lib/storageService';
import type { AppView, MemberRecord, PersonCategory, WorkerRecord } from './types';

function AppShell() {
  const [currentView, setCurrentView] = useState<AppView>('accueil');
  const [category, setCategory] = useState<PersonCategory>('ouvrier');
  const [data, setData] = useState<{
    workers: WorkerRecord[];
    members: MemberRecord[];
  }>(() => loadAllRecords());

  const refreshRecords = useCallback(() => {
    setData(loadAllRecords());
  }, []);

  const navigate = useCallback((view: AppView) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startRegistration = useCallback((cat: PersonCategory) => {
    setCategory(cat);
    setCurrentView('enregistrer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-dvh flex flex-col bg-white text-[#16241C]">
      <TopHeader
        currentView={currentView}
        onNavigate={navigate}
        onQuickAdd={() => startRegistration('ouvrier')}
      />

      <main className="flex-1 pb-20 md:pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {currentView === 'accueil' && (
              <AccueilView
                workerCount={data.workers.length}
                memberCount={data.members.length}
                onStartRegistration={startRegistration}
                onOpenRegistry={() => navigate('registre')}
              />
            )}

            {currentView === 'enregistrer' && (
              <RegistrationFlow
                initialCategory={category}
                onCategoryChange={setCategory}
                onRecordCreated={refreshRecords}
                onGoToRegistry={() => navigate('registre')}
                onBackHome={() => navigate('accueil')}
              />
            )}

            {currentView === 'registre' && (
              <AdminDirectoryView
                workers={data.workers}
                members={data.members}
                onDataChanged={refreshRecords}
                onStartRegistration={startRegistration}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <MobileBottomNav currentView={currentView} onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AppShell />
      </MotionConfig>
    </ErrorBoundary>
  );
}
