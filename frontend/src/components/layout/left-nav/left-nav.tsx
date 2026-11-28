import { useEffect, useState } from "react";
import { ChevronRight, FolderKanban, Building2, Users, type LucideIcon } from "lucide-react";
import { Link, useLocation } from "react-router";
import { paths } from "@/lib/paths";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";

const navItems = [
  {
    label: "Team",
    icon: Users,
    subItems: [
      { label: "People", path: paths.people.list },
      { label: "Groups", path: paths.groups.list },
    ],
  },
  {
    label: "Projects",
    path: paths.projects,
    icon: FolderKanban,
  },
  {
    label: "Organizations",
    path: paths.organizations,
    icon: Building2,
  },
];

function isPathActive(pathname: string, path: string) {
  return pathname === path || pathname.startsWith(path + "/");
}

interface NavGroupItemProps {
  label: string;
  icon: LucideIcon;
  subItems: { label: string; path: string }[];
  pathname: string;
}

function NavGroupItem({ label, icon: Icon, subItems, pathname }: NavGroupItemProps) {
  const { setOpenMobile } = useSidebar();
  const isGroupActive = subItems.some((subItem) => isPathActive(pathname, subItem.path));
  const [open, setOpen] = useState(isGroupActive);

  useEffect(() => {
    if (isGroupActive) {
      setOpen(true);
    }
  }, [isGroupActive]);

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="group/collapsible">
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton isActive={isGroupActive && !open}>
            <Icon />
            <span>{label}</span>
            <ChevronRight className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub className="gap-1 py-1">
            {subItems.map((subItem) => (
              <SidebarMenuSubItem key={subItem.path}>
                <SidebarMenuSubButton asChild isActive={isPathActive(pathname, subItem.path)}>
                  <Link to={subItem.path} onClick={() => setOpenMobile(false)}>
                    {subItem.label}
                  </Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

export function LeftNav() {
  const location = useLocation();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar className="top-(--header-height) h-[calc(100svh-var(--header-height))]">
      <SidebarContent>
        <SidebarGroup className="px-3 py-4">
          <SidebarGroupContent>
            <nav aria-label="Main">
              <SidebarMenu className="gap-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;

                  if (item.subItems) {
                    return (
                      <NavGroupItem
                        key={item.label}
                        label={item.label}
                        icon={Icon}
                        subItems={item.subItems}
                        pathname={location.pathname}
                      />
                    );
                  }

                  return (
                    <SidebarMenuItem key={item.path}>
                      <SidebarMenuButton
                        asChild
                        isActive={isPathActive(location.pathname, item.path)}
                      >
                        <Link to={item.path} onClick={() => setOpenMobile(false)}>
                          <Icon />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
