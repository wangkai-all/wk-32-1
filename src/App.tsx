import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { ImportPage } from '@/pages/ImportPage';
import { MappingPage } from '@/pages/MappingPage';
import { PreviewPage } from '@/pages/PreviewPage';
import { ExportPage } from '@/pages/ExportPage';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<ImportPage />} />
          <Route path="/mapping" element={<MappingPage />} />
          <Route path="/preview" element={<PreviewPage />} />
          <Route path="/export" element={<ExportPage />} />
        </Route>
      </Routes>
    </Router>
  );
}
