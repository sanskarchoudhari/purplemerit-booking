
import DashboardSidebar from "@/components/bookings/DashboardSidebar";
import "@/components/bookings/bookings.css";
import CallNotification from "@/components/bookings/call-notice/CallNotification";
import { CallProvider } from "@/components/bookings/call-notice/CallProvider";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <CallProvider>
            <div className="booking-dashboard">

                <DashboardSidebar />

                <div className="dashboard-page-content">
                    {children}
                </div>
                <CallNotification />
            </div>
        </CallProvider>
    );
}
