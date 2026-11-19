import React from 'react';
import { Drawer as VaulDrawer } from 'vaul';

/**
 * ModernDrawer — Bottom Sheet Modal vuốt chạm chuẩn iOS (Vaul)
 * Cho phép người dùng di động vuốt kéo xuống để đóng cực êm.
 */
export function ModernDrawer({
  open,
  onOpenChange,
  title,
  description,
  children,
  trigger,
  className = ''
}) {
  return (
    <VaulDrawer.Root open={open} onOpenChange={onOpenChange} shouldScaleBackground>
      {trigger && <VaulDrawer.Trigger asChild>{trigger}</VaulDrawer.Trigger>}
      <VaulDrawer.Portal>
        <VaulDrawer.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998] transition-opacity" />
        <VaulDrawer.Content
          className={`fixed bottom-0 left-0 right-0 max-h-[88vh] z-[9999] flex flex-col rounded-t-[24px] bg-white border-t border-slate-200 shadow-2xl p-5 ${className}`}
        >
          {/* iOS Grab Handle Indicator */}
          <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-slate-300 mb-4 cursor-grab active:cursor-grabbing" />
          
          {title && (
            <VaulDrawer.Title className="text-lg font-bold tracking-tight text-slate-900 mb-1">
              {title}
            </VaulDrawer.Title>
          )}
          {description && (
            <VaulDrawer.Description className="text-xs text-slate-500 mb-4">
              {description}
            </VaulDrawer.Description>
          )}

          <div className="flex-1 overflow-y-auto overflow-x-hidden">
            {children}
          </div>
        </VaulDrawer.Content>
      </VaulDrawer.Portal>
    </VaulDrawer.Root>
  );
}

export default ModernDrawer;
