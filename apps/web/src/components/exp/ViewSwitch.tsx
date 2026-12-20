import { t } from '@airlab/content';

export function ViewSwitch({flat,onChange}:{flat:boolean;onChange(flat:boolean):void}) {
  return <div className="seg" role="group" aria-label={t('demo.viewLabel')}>
    <button type="button" style={{minHeight:48}} aria-pressed={flat} onClick={()=>onChange(true)}>{t('demo.view2d')}</button>
    <button type="button" style={{minHeight:48}} aria-pressed={!flat} onClick={()=>onChange(false)}>{t('demo.view3d')}</button>
  </div>;
}
