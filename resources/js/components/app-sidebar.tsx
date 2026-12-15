import { Link, usePage } from '@inertiajs/react';
import { Bike, CalendarClock, ClipboardList, LogIn, Truck, UserPlus, Users, Wrench } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard, login, register } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Velosipēdi',
        href: '/velosipedi',
        icon: Bike,
    },
    {
        title: 'Manas rezervācijas',
        href: '/rezervacijas',
        icon: CalendarClock,
    },
];

const adminNavItems: NavItem[] = [
    {
        title: 'Velosipēdi un punkti',
        href: '/admin/velosipedi',
        icon: Wrench,
    },
    {
        title: 'Pārvietojumi',
        href: '/parvietojumi',
        icon: Truck,
    },
    {
        title: 'Visas rezervācijas',
        href: '/admin/rezervacijas',
        icon: ClipboardList,
    },
    {
        title: 'Lietotāji',
        href: '/admin/lietotaji',
        icon: Users,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props;

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
                {auth.user?.is_admin && <NavMain items={adminNavItems} label="Darbiniekiem" />}
            </SidebarContent>

            <SidebarFooter>
                {auth.user ? <NavUser /> : <ViesaDarbibas />}
            </SidebarFooter>
        </Sidebar>
    );
}

function ViesaDarbibas() {
    return (
        <SidebarMenu className="gap-1">
            <SidebarMenuItem>
                <SidebarMenuButton
                    asChild
                    tooltip={{ children: 'Ielogoties' }}
                    className="bg-sidebar-primary font-medium text-sidebar-primary-foreground hover:bg-sidebar-primary/90 hover:text-sidebar-primary-foreground"
                >
                    <Link href={login()}>
                        <LogIn />
                        <span>Ielogoties</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip={{ children: 'Reģistrēties' }}>
                    <Link href={register()}>
                        <UserPlus />
                        <span>Reģistrēties</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
