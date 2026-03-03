import { useState } from "react";
import Layout from "./Layout";
import DashboardPage from "./pages/DashboardPage";
import ToolsPage from "./pages/ToolsPage";
import ScamGuardPage from "./pages/ScamGuardPage";
import PrivacyControlsPage from "./pages/PrivacyControlsPage";
import IdentityProtectionPage from "./pages/IdentityProtectionPage";
import SettingsPage from "./pages/SettingsPage";
import SubscriptionPage from "./pages/SubscriptionPage";

type Page = "dashboard" | "identity" | "privacy" | "tools" | "scamguard" | "subscription" | "settings";

function App() {
  const [page, setPage] = useState<Page>("dashboard");

  const renderPage = () => {
    switch (page) {
      case "dashboard":
        return <DashboardPage />;
      case "tools":
        return <ToolsPage />;
      case "scamguard":
        return <ScamGuardPage />;
      case "privacy":
        return <PrivacyControlsPage />;
      case "identity":
        return <IdentityProtectionPage />;
      case "settings":
        return <SettingsPage />;
      case "subscription":
        return <SubscriptionPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <Layout page={page} onPage={setPage}>
      {renderPage()}
    </Layout>
  );
}

export default App;
