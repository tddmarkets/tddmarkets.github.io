import {DownloadSimple, Share} from '@phosphor-icons/react';
import {useState} from 'react';
import {Button} from '@/src/components/Button';
import {usePWAInstall} from '@/src/hooks/usePWAInstall';

export function PWAInstallCard() {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  return (
    <div className="rounded-[16px] border border-[rgba(232,176,75,0.22)] bg-[rgba(232,176,75,0.06)] p-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-[#F2EFE9]">Install App</p>
          <p className="mt-0.5 text-[11px] text-[#9AA0A8]">Home screen ready</p>
        </div>
        {isInstallable ? (
          <Button size="sm" onClick={() => void install()}>
            <DownloadSimple size={14} weight="bold" />
            <span>Install</span>
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={() => setShowIOSGuide((v) => !v)}>
            <Share size={14} weight="bold" />
            <span>Guide</span>
          </Button>
        )}
      </div>

      {isIOS && showIOSGuide && (
        <div className="mt-2.5 rounded-[12px] border border-[rgba(255,255,255,0.06)] bg-[#0B0D10] p-2.5 text-[11px] text-[#9AA0A8]">
          Safari → Share → Add to Home Screen
        </div>
      )}
    </div>
  );
}
