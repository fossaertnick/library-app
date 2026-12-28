import { Route, Routes, useLocation } from 'react-router-dom';
import { SideMenu } from './components/SideMenu';
import { ActivityView } from './views/activity/ActivityView';
import { AnnouncementsView } from './views/announcements/AnnouncementsView';
import { AuthorsView } from './views/authors/AuthorsView';
import { AuthorView } from './views/authors/AuthorView';
import { BookFormView } from './views/books/BookFormView';
import { BookView } from './views/books/BookView';
import { CatalogueView } from './views/books/CatalogueView';
import { ImportView } from './views/books/ImportView';
import { ClubsView } from './views/clubs/ClubsView';
import { ClubView } from './views/clubs/ClubView';
import { DashboardView } from './views/dashboard/DashboardView';
import { DeskView } from './views/desk/DeskView';
import { EventsView } from './views/events/EventsView';
import { EventView } from './views/events/EventView';
import { FinesView } from './views/fines/FinesView';
import { GenresView } from './views/genres/GenresView';
import { HoldsView } from './views/holds/HoldsView';
import { ListsView } from './views/lists/ListsView';
import { ListView } from './views/lists/ListView';
import { LoansView } from './views/loans/LoansView';
import { MembersView } from './views/members/MembersView';
import { MemberView } from './views/members/MemberView';
import { MessagesView } from './views/messages/MessagesView';
import { NotFoundView } from './views/NotFoundView';
import { OrdersView } from './views/orders/OrdersView';
import { OrderView } from './views/orders/OrderView';
import { PartnerLoansView } from './views/partner-loans/PartnerLoansView';
import { ReportsView } from './views/reports/ReportsView';
import { ReviewsView } from './views/reviews/ReviewsView';
import { OpeningHoursView } from './views/settings/OpeningHoursView';
import { SettingsView } from './views/settings/SettingsView';
import { ShelfView } from './views/shelves/ShelfView';
import { ShelvesView } from './views/shelves/ShelvesView';
import { StocktakesView } from './views/stocktakes/StocktakesView';
import { StocktakeView } from './views/stocktakes/StocktakeView';
import { SuggestionsView } from './views/suggestions/SuggestionsView';
import { SuppliersView } from './views/suppliers/SuppliersView';

export function App() {
  const { pathname } = useLocation();
  return (
    <div className="layout">
      <SideMenu />
      {/* another address starts with a fresh page, also when it is the same kind of page */}
      <main key={pathname}>
        <Routes>
          <Route path="/" element={<DashboardView />} />
          <Route path="/desk" element={<DeskView />} />
          <Route path="/loans" element={<LoansView />} />
          <Route path="/holds" element={<HoldsView />} />
          <Route path="/partner-loans" element={<PartnerLoansView />} />
          <Route path="/books" element={<CatalogueView />} />
          <Route path="/books/new" element={<BookFormView />} />
          <Route path="/books/import" element={<ImportView />} />
          <Route path="/books/:id" element={<BookView />} />
          <Route path="/books/:id/edit" element={<BookFormView />} />
          <Route path="/authors" element={<AuthorsView />} />
          <Route path="/authors/:id" element={<AuthorView />} />
          <Route path="/genres" element={<GenresView />} />
          <Route path="/shelves" element={<ShelvesView />} />
          <Route path="/shelves/:id" element={<ShelfView />} />
          <Route path="/stocktakes" element={<StocktakesView />} />
          <Route path="/stocktakes/:id" element={<StocktakeView />} />
          <Route path="/lists" element={<ListsView />} />
          <Route path="/lists/:id" element={<ListView />} />
          <Route path="/reviews" element={<ReviewsView />} />
          <Route path="/members" element={<MembersView />} />
          <Route path="/members/:id" element={<MemberView />} />
          <Route path="/fines" element={<FinesView />} />
          <Route path="/messages" element={<MessagesView />} />
          <Route path="/events" element={<EventsView />} />
          <Route path="/events/:id" element={<EventView />} />
          <Route path="/clubs" element={<ClubsView />} />
          <Route path="/clubs/:id" element={<ClubView />} />
          <Route path="/announcements" element={<AnnouncementsView />} />
          <Route path="/suggestions" element={<SuggestionsView />} />
          <Route path="/orders" element={<OrdersView />} />
          <Route path="/orders/:id" element={<OrderView />} />
          <Route path="/suppliers" element={<SuppliersView />} />
          <Route path="/reports" element={<ReportsView />} />
          <Route path="/activity" element={<ActivityView />} />
          <Route path="/opening-hours" element={<OpeningHoursView />} />
          <Route path="/settings" element={<SettingsView />} />
          <Route path="*" element={<NotFoundView />} />
        </Routes>
      </main>
    </div>
  );
}
