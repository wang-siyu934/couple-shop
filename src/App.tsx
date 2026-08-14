import { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import MenuPage from "@/pages/MenuPage";
import GiftsPage from "@/pages/GiftsPage";
import TravelPage from "@/pages/TravelPage";
import WishesPage from "@/pages/WishesPage";
import { useShopStore } from "@/store/useShopStore";

function Bootstrapper() {
  const startAutoSync = useShopStore((s) => s.startAutoSync);
  const roomCode = useShopStore((s) => s.roomCode);
  const syncNow = useShopStore((s) => s.syncNow);
  const getCloudConfig = useShopStore((s) => s.getCloudConfig);

  useEffect(() => {
    const unsubscribe = startAutoSync();
    // 启动时如果本地有 roomCode 且配置已就位，主动同步一次
    if (roomCode && getCloudConfig()) {
      void syncNow();
    }
    return unsubscribe;
    // 只在挂载时做一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}

export default function App() {
  return (
    <Router>
      <Bootstrapper />
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/gifts" element={<GiftsPage />} />
          <Route path="/travel" element={<TravelPage />} />
          <Route path="/wishes" element={<WishesPage />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Layout>
    </Router>
  );
}
