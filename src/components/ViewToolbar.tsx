import { Box, Eye, Hash, Layers, Orbit, RotateCcw, Wind } from 'lucide-react';
import { t, UI } from '../data/i18n';
import { useTrainerStore } from '../store/useTrainerStore';
import type { ViewStyle } from '../types';

export function ViewToolbar() {
  const locale = useTrainerStore((s) => s.locale);
  const viewStyle = useTrainerStore((s) => s.viewStyle);
  const setViewStyle = useTrainerStore((s) => s.setViewStyle);
  const showFlow = useTrainerStore((s) => s.showFlow);
  const toggleFlow = useTrainerStore((s) => s.toggleFlow);
  const showPins = useTrainerStore((s) => s.showPins);
  const togglePins = useTrainerStore((s) => s.togglePins);
  const autoRotate = useTrainerStore((s) => s.autoRotate);
  const toggleAutoRotate = useTrainerStore((s) => s.toggleAutoRotate);
  const triggerCameraReset = useTrainerStore((s) => s.triggerCameraReset);

  const views: Array<{ id: ViewStyle; icon: React.ReactNode; label: string }> = [
    { id: 'solid', icon: <Box size={14} />, label: t(UI.views.solid, locale) },
    { id: 'cutaway', icon: <Eye size={14} />, label: t(UI.views.cutaway, locale) },
    { id: 'exploded', icon: <Layers size={14} />, label: t(UI.views.exploded, locale) },
  ];

  return (
    <div className="view-toolbar" role="toolbar" aria-label="3D view controls">
      <div className="seg-group">
        {views.map((v) => (
          <button
            key={v.id}
            type="button"
            id={`view-${v.id}`}
            className={`seg-btn ${viewStyle === v.id ? 'active' : ''}`}
            onClick={() => setViewStyle(v.id)}
          >
            {v.icon}
            <span>{v.label}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        id="toggle-flow"
        className={`icon-pill-btn ${showFlow ? 'active' : ''}`}
        onClick={toggleFlow}
        title={t(UI.views.flow, locale)}
        aria-label={t(UI.views.flow, locale)}
      >
        <Wind size={15} />
      </button>

      <button
        type="button"
        id="toggle-pins"
        className={`icon-pill-btn ${showPins ? 'active' : ''}`}
        onClick={togglePins}
        title={t(UI.views.pins, locale)}
        aria-label={t(UI.views.pins, locale)}
      >
        <Hash size={15} />
      </button>

      <button
        type="button"
        id="toggle-autorotate"
        className={`icon-pill-btn ${autoRotate ? 'active' : ''}`}
        onClick={toggleAutoRotate}
        title="Auto-Rotate 360°"
        aria-label="Auto-Rotate 360°"
      >
        <Orbit size={15} />
      </button>

      <button
        type="button"
        id="reset-camera"
        className="icon-pill-btn"
        onClick={triggerCameraReset}
        title={t(UI.views.resetCam, locale)}
        aria-label={t(UI.views.resetCam, locale)}
      >
        <RotateCcw size={15} />
      </button>
    </div>
  );
}
