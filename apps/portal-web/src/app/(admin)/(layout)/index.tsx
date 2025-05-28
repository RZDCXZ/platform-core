"use client";

import { useApplicationContext } from "@/contexts/application";

import { Leftbar } from "./slots/leftbar";
import { Topbar } from "./slots/topbar";

interface IAdminLayoutProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- children can be of any type
  children: any;
  leftbar: React.ReactNode;
}

function AdminLayout({ children, leftbar }: IAdminLayoutProps) {
  const { name, scope, darkLogo, lightLogo, avatar } = useApplicationContext();

  return (
    <div className="flex grow overflow-hidden">
      <Leftbar darkLogo={darkLogo} lightLogo={lightLogo}>
        {leftbar}
      </Leftbar>
      <div className="flex grow flex-col overflow-hidden">
        <Topbar avatar={avatar} name={name} scope={scope} />
        <div className="grow overflow-hidden">
          <div className="bg-background! size-full overflow-auto p-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;
