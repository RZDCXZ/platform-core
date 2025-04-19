'use client';

import { useRef } from 'react';

import { Button } from '@repo/ui/button';
import {
  FilePlus,
  FolderPlus,
  Folders,
  HelpCircle,
  Keyboard,
  LayoutDashboard,
  Search,
  User,
  UserPlus,
  X,
} from '@repo/ui/icons';
import { Input } from '@repo/ui/input';
import { Menu, MenuItem, MenuTitle } from '@repo/ui/menu';
import { Modal } from '@repo/ui/modal';

export function SearchButton() {
  const modalRef = useRef<HTMLDialogElement | null>(null);

  const openModal = () => {
    modalRef.current?.showModal();
  };

  return (
    <>
      <Button
        aria-label="Search button"
        className="!hidden h-9 w-48 items-center !justify-start gap-3 !border-base-content/20 hover:!border-transparent hover:!bg-base-content/20 sm:!flex"
        onClick={openModal}
        size="sm"
        variant="outline"
      >
        <Search className="!text-base-content/60" size={15} />
        <span className="!text-base-content/60">Search</span>
      </Button>
      <Button
        aria-label="Search button"
        className="!flex !border-base-content/20 hover:!border-transparent hover:!bg-base-content/20 sm:!hidden"
        onClick={openModal}
        shape="circle"
        size="sm"
        variant="outline"
      >
        <Search className="text-base-content/60" size={15} />
      </Button>
      <Modal backdrop className="p-0" ref={modalRef}>
        <div className="flex flex-row items-center rounded-box p-2 px-5">
          <Search className="text-base-content/70" size={18} />
          <Input
            borderOffset={false}
            bordered={false}
            className="w-full text-base focus:!border-transparent focus:!outline-0"
            placeholder="Search along dashboard"
            size="sm"
          />
          <form method="dialog">
            <Button
              aria-label="Close search modal"
              color="ghost"
              shape="circle"
              size="sm"
              startIcon={<X size={16} />}
            />
          </form>
        </div>
        <div className="border-t border-base-content/10">
          <Menu>
            <MenuTitle>Actions</MenuTitle>
            <MenuItem>
              <div>
                <FolderPlus size={18} />
                <p className="grow text-sm">Create a new folder</p>
              </div>
            </MenuItem>
            <MenuItem>
              <div>
                <FilePlus size={18} />
                <p className="grow text-sm">Upload new document</p>
              </div>
            </MenuItem>
            <MenuItem>
              <div>
                <UserPlus size={18} />
                <p className="grow text-sm">Invite to project</p>
              </div>
            </MenuItem>
            <hr className="-mx-2 mt-3 h-px border-base-content/10" />
            <MenuTitle>Quick Links</MenuTitle>

            <MenuItem>
              <div>
                <Folders size={18} />
                <p className="grow text-sm">File Manager</p>
              </div>
            </MenuItem>
            <MenuItem>
              <div>
                <User size={18} />
                <p className="grow text-sm">Profile</p>
              </div>
            </MenuItem>
            <MenuItem>
              <div>
                <LayoutDashboard size={18} />
                <p className="grow text-sm">Dashboard</p>
              </div>
            </MenuItem>
            <MenuItem>
              <div>
                <HelpCircle size={18} />
                <p className="grow text-sm">Support</p>
              </div>
            </MenuItem>
            <MenuItem>
              <div>
                <Keyboard size={18} />
                <p className="grow text-sm">Keyboard Shortcuts</p>
              </div>
            </MenuItem>
          </Menu>
        </div>
      </Modal>
    </>
  );
}
