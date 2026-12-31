import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import AttributionTracker from "./components/AttributionTracker";
import KeepQueryRedirect from "./components/KeepQueryRedirect";
import FrenchRedirect from "./components/FrenchRedirect";
import SessionKeepAlive from "./components/SessionKeepAlive";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Layout from "./components/Layout";
import ActiveMemberGate from "./components/ActiveMemberGate";
import Index from "./pages/Index";
import ThisWeek from "./pages/ThisWeek";
import HowWeLearn from "./pages/HowWeLearn";
import BlogHome from "./pages/BlogHome";
import BlogAbout from "./pages/BlogAbout";
import BlogPost from "./pages/BlogPost";

import Events from "./pages/Events";
import Corporate from "./pages/Corporate";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import TryASession from "./pages/TryASession";
import BringAFriend from "./pages/BringAFriend";
import NotFound from "./pages/NotFound";
import LocationSchedule from "./pages/LocationSchedule";
import Resources from "./pages/Resources";
import SessionSongs from "./pages/SessionSongs";
import { CURRENT_SESSION_RESOURCES_PATH } from "@/data/currentSession";
import SendEmail from "./pages/SendEmail";
import LocationChat from "./pages/LocationChat";
import ManageMembers from "./pages/ManageMembers";
import ManageProspects from "./pages/ManageProspects";
import MemberDetail from "./pages/MemberDetail";
import PaymentSuccess from "./pages/PaymentSuccess";
import ResetPassword from "./pages/ResetPassword";
import SignedUpUsers from "./pages/SignedUpUsers";
import Subscribe from "./pages/Subscribe";
import Unsubscribe from "./pages/Unsubscribe";
import CRM from "./pages/CRM";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";

import PopupStudio77 from "./pages/PopupStudio77";
import PopupReservations from "./pages/PopupReservations";
import CheckIn from "./pages/CheckIn";
import About from "./pages/About";
import Register from "./pages/Register";
import Terms from "./pages/Terms";
import ChoirLocation from "./pages/ChoirLocation";
import OpenHouseRegister from "./pages/OpenHouseRegister";
import SingForTheHerd from "./pages/SingForTheHerd";
import Campaigns from "./pages/Campaigns";
import Deliverability from "./pages/Deliverability";
import RsvpConfirm from "./pages/RsvpConfirm";
import OAuthConsent from "./pages/OAuthConsent";
import HudsonOpenHouse from "./pages/HudsonOpenHouse";
import SignupIssues from "./pages/SignupIssues";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
      <Toaster />
      <Sonner />
      <SessionKeepAlive />
      <BrowserRouter>
        <ScrollToTop />
        <AttributionTracker />
        <Layout>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/this-week" element={<ActiveMemberGate><ThisWeek /></ActiveMemberGate>} />
            <Route path="/how-we-learn" element={<ActiveMemberGate><HowWeLearn /></ActiveMemberGate>} />
            <Route path="/schedule/:locationSlug" element={<ActiveMemberGate><LocationSchedule /></ActiveMemberGate>} />
            
            <Route path="/events" element={<Events />} />
            <Route path="/tra-la-la" element={<BlogHome />} />
            <Route path="/tra-la-la/about" element={<BlogAbout />} />
            <Route path="/tra-la-la/:slug" element={<BlogPost />} />
            <Route path="/register" element={<Register />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/resources" element={<ActiveMemberGate><KeepQueryRedirect to={CURRENT_SESSION_RESOURCES_PATH} /></ActiveMemberGate>} />
            <Route path={CURRENT_SESSION_RESOURCES_PATH} element={<ActiveMemberGate><SessionSongs /></ActiveMemberGate>} />
            <Route path="/resources/archive" element={<ActiveMemberGate><Resources /></ActiveMemberGate>} />
            {/* Fall 2026 is archived: old links land on the archive */}
            <Route path="/resources/fall-2026" element={<ActiveMemberGate><Navigate to="/resources/archive" replace /></ActiveMemberGate>} />
            <Route path="/corporate" element={<Corporate />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/login" element={<Login />} />
            <Route path="/try" element={<TryASession />} />
            <Route path="/open-house" element={<OpenHouseRegister />} />
            <Route path="/bring-a-friend" element={<BringAFriend />} />
            <Route path="/send-email" element={<SendEmail />} />
            <Route path="/chat" element={<ActiveMemberGate><LocationChat /></ActiveMemberGate>} />
            <Route path="/manage-members" element={<ManageMembers />} />
            <Route path="/manage-members/:memberId" element={<MemberDetail />} />
            <Route path="/manage-prospects" element={<ManageProspects />} />
            <Route path="/payment-success" element={<PaymentSuccess />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/signed-up-users" element={<SignedUpUsers />} />
            <Route path="/subscribe" element={<Subscribe />} />
            <Route path="/unsubscribe" element={<Unsubscribe />} />
            <Route path="/crm" element={<CRM />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/signup-issues" element={<SignupIssues />} />


            <Route path="/popup/studio-77" element={<PopupStudio77 />} />
            <Route path="/popup-reservations" element={<PopupReservations />} />
            <Route path="/checkin/:token" element={<CheckIn />} />
            <Route path="/about" element={<About />} />
            <Route path="/choir/:city" element={<ChoirLocation />} />
            <Route path="/tickets/sing-for-the-herd" element={<SingForTheHerd />} />
            <Route path="/fall-registration" element={<KeepQueryRedirect to="/register" />} />
            <Route path="/campaigns" element={<Campaigns />} />
            <Route path="/deliverability" element={<Deliverability />} />
            <Route path="/rsvp" element={<RsvpConfirm />} />
            <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
            <Route path="/hudson-open-house" element={<HudsonOpenHouse />} />
            <Route path="/fr/hudson-open-house" element={<HudsonOpenHouse lang="fr" />} />


            {/* SEO redirects for legacy indexed URLs */}
            <Route path="/website-about-us" element={<Navigate to="/about" replace />} />
            <Route path="/website-about-us/*" element={<Navigate to="/about" replace />} />
            <Route path="/website-contact-us" element={<Navigate to="/about" replace />} />
            <Route path="/website-contact-us/*" element={<Navigate to="/about" replace />} />
            <Route path="/club-choir-page-sessions" element={<KeepQueryRedirect to="/register" />} />
            <Route path="/club-choir-page-sessions/*" element={<KeepQueryRedirect to="/register" />} />
            {/* Registration route variants — keep UTM params for attribution */}
            <Route path="/registration" element={<KeepQueryRedirect to="/register" />} />
            <Route path="/registration/*" element={<KeepQueryRedirect to="/register" />} />
            <Route path="/register/*" element={<KeepQueryRedirect to="/register" />} />
            <Route path="/themed-events" element={<Navigate to="/events" replace />} />
            <Route path="/themed-events/*" element={<Navigate to="/events" replace />} />
            <Route path="/fr" element={<FrenchRedirect />} />
            <Route path="/fr/*" element={<FrenchRedirect />} />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
