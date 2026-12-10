"""حالة مشتركة بين الوحدات (تُضبط عند التشغيل وفي الاختبارات)."""
cfg = None               # config.Config
db = None                # db.DB
bot_id = None            # معرّف البوت
channel_id = None        # المعرّف الرقمي للقناة
channel_username = None  # يوزر القناة بدون @
owner_id = None         # مالك القناة (يُكتشف تلقائياً ويُعدّ موثوقاً دائماً)
