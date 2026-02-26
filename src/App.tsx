import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { Detail } from './pages/Detail';
import { MountainSnow } from 'lucide-react';

function Header() {
  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 flex-shrink-0 z-10">
      <MountainSnow size={24} className="text-blue-600" />
      <div>
        <h1 className="font-bold text-gray-900 leading-tight">SkiTour Planner</h1>
        <p className="text-xs text-gray-500 leading-tight">Alps — Northern Italy &amp; Switzerland</p>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter basename="/skitouring-app">
      <div className="flex flex-col h-screen bg-gray-50">
        <Header />
        <main className="flex-1 min-h-0 overflow-hidden">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/route/:id" element={
              <div className="h-full overflow-y-auto overflow-x-hidden">
                <Detail />
              </div>
            } />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
