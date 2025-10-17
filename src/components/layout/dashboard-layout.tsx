'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { getAuth, signOut } from 'firebase/auth';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Separator } from '@/components/ui/separator';
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarRail,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from '@/components/ui/sidebar';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    ChevronRight,
    ChevronsUpDown,
    LogOut,
    User as UserIcon,
    Users,
    ClipboardList,
    BookOpenCheck,
    GraduationCap,
    LayoutDashboard,
    Settings,
    Library,
    BookOpen,
    BookCopy,
} from 'lucide-react';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';
import { useIsMobile } from '@/hooks/use-mobile';
import { useUser, useFirebase } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { Logo } from '../logo';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';
import { UserProfile } from '@/types/user-profile';
import Link from 'next/link';
import { N8NChatbot } from '@/components/chatbot/n8n-chatbot';
import { SimpleN8NChat } from '@/components/chatbot/simple-n8n-chat';

type NavItem = {
  title: string;
  icon: React.ElementType;
  url?: string;
  isActive?: boolean;
  items?: {
    title: string;
    url: string;
  }[];
};

const getNavItemsByRole = (role: UserProfile['role']): NavItem[] => {
  switch (role) {
    case 'admin':
      return [
        { title: 'Dashboard', icon: LayoutDashboard, url: '/admin' },
        { title: 'Usuarios', icon: Users, url: '/admin/users' },
        { title: 'Gestion Estudiantes', icon: GraduationCap, url: '/admin/students' },
        { title: 'Secciones', icon: Library, url: '/admin/sections' },
        { title: 'Contenido', icon: BookOpen, url: '/admin/content' },
        { title: 'Configuración', icon: Settings, url: '/admin/settings' },
      ];
    case 'teacher':
      return [
        { title: 'Dashboard', icon: LayoutDashboard, url: '/teacher' },
        { title: 'Mis Secciones', icon: Library, url: '/teacher/sections' },
        { title: 'Actividades', icon: ClipboardList, url: '/teacher/activities' },
        { title: 'Calificaciones', icon: BookOpenCheck, url: '/teacher/grades' },
      ];
    case 'student':
        return [
        { title: 'Dashboard', icon: LayoutDashboard, url: '/student' },
        { title: 'Sesiones', icon: BookCopy, url: '/student/sessions' },
        { title: 'Mis Calificaciones', icon: GraduationCap, url: '/student/grades' },
      ];
    default:
      return [];
  }
};


export function DashboardLayout({
  children,
  userProfile,
  breadcrumb,
}: {
  children: React.ReactNode;
  userProfile: UserProfile;
  breadcrumb: { title: string, href: string }[];
}) {
  const isMobile = useIsMobile();
  const router = useRouter();
  const { auth } = useFirebase();
  const { toast } = useToast();

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      toast({ title: 'Sesión cerrada exitosamente.' });
      router.push('/login');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error al cerrar sesión',
        description: error.message,
      });
    }
  };
  
  const navItems = getNavItemsByRole(userProfile.role);

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
                 <SidebarMenuButton
                    size="lg"
                    className="cursor-default hover:bg-transparent"
                  >
                    <Logo className="w-full justify-center group-data-[collapsible=icon]:w-auto"/>
                  </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Menú</SidebarGroupLabel>
            <SidebarMenu>
              {navItems.map((item, index) => (
                item.items ? (
                <Collapsible
                  key={item.title}
                  asChild
                  defaultOpen={item.isActive}
                  className="group/collapsible"
                >
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton tooltip={item.title}>
                        {item.icon && <item.icon />}
                        <span>{item.title}</span>
                        <ChevronRight className="ml-auto transition-transform duration-300 group-data-[state=open]/collapsible:rotate-90" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.items?.map((subItem) => (
                          <SidebarMenuSubItem key={subItem.title}>
                            <SidebarMenuSubButton asChild>
                              <a href={subItem.url}>
                                <span>{subItem.title}</span>
                              </a>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
                ) : (
                <SidebarMenuItem key={index}>
                  <SidebarMenuButton asChild tooltip={item.title}>
                      <a href={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
                      </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                )
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                  >
                    <Avatar className="h-8 w-8 rounded-lg">
                       <AvatarImage src={userProfile.photoURL} />
                       <AvatarFallback className="rounded-lg">
                          {userProfile.fullName.charAt(0).toUpperCase()}
                       </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="font-semibold">
                        {userProfile.fullName}
                      </span>
                      <span className="truncate text-xs">
                        {userProfile.email}
                      </span>
                    </div>
                    <ChevronsUpDown className="ml-auto size-4" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                  side="top"
                  align="end"
                  sideOffset={4}
                >
                  <DropdownMenuGroup>
                    <DropdownMenuItem asChild>
                      <Link href="/settings">
                        <UserIcon className="mr-2 h-4 w-4" />
                        <span>Perfil</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4"/>
                      <span>Cerrar Sesión</span>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                {breadcrumb.map((item, index) => (
                  <React.Fragment key={`${item.href}-${index}`}>
                    <BreadcrumbItem>
                      {index === breadcrumb.length - 1 ? (
                        <BreadcrumbPage>{item.title}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink href={item.href}>{item.title}</BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                    {index < breadcrumb.length - 1 && <BreadcrumbSeparator />}
                  </React.Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 pt-0">
          {children}
        </main>
      </SidebarInset>

      {/* N8N Chatbot - Solo para estudiantes */}
      {userProfile.role === 'student' && (
        <>
          <SimpleN8NChat userProfile={userProfile} />
          <N8NChatbot userProfile={userProfile} />
        </>
      )}
    </SidebarProvider>
  );
};

export function DashboardLoader() {
    return (
        <div className="flex">
            <div className="w-64 h-screen p-4">
                <Skeleton className="h-12 w-full mb-4"/>
                <Skeleton className="h-8 w-full mb-2"/>
                <Skeleton className="h-8 w-full mb-2"/>
                <Skeleton className="h-8 w-full mb-2"/>
            </div>
            <div className="flex-1 p-4">
                <Skeleton className="h-12 w-full mb-4"/>
                <Skeleton className="h-64 w-full"/>
            </div>
        </div>
    )
}
