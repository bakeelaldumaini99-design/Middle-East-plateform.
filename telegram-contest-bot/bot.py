"""🌑 ظل الشرق — نقطة التشغيل: حماية القناة + المسابقات."""
import asyncio
import logging
import time

from aiogram import Bot, Dispatcher
from aiogram.client.default import DefaultBotProperties
from aiogram.enums import ParseMode
from aiogram.exceptions import TelegramAPIError

import config
import contest
import guard
import state as S
from db import DB

log = logging.getLogger("shadow")


async def scheduler(bot: Bot):
    last_board = 0
    while True:
        try:
            await guard.periodic(bot)
            c = await S.db.contest()
            now = int(time.time())
            if c["active"] and c["end"] and now >= c["end"]:
                await S.db.set("active", 0)
                await contest.publish_board(bot)
                await contest.do_draw(bot, S.cfg.winners_count, S.cfg.draw_mode)
                await guard.alert(bot, "⏰ انتهت المسابقة وتم سحب الفائزين وإعلانهم. استخدم /export لتنزيل الأسماء.")
            elif c["active"] and S.cfg.board_interval_min and now - last_board >= S.cfg.board_interval_min * 60:
                await contest.publish_board(bot)
                last_board = now
        except Exception:
            log.exception("scheduler error")
        await asyncio.sleep(30)


async def check_rights(bot: Bot):
    """ينبّه المشرفين إن نقصت صلاحيات البوت اللازمة للحماية."""
    need = {
        "can_invite_users": "دعوة المستخدمين عبر رابط (المسابقة)",
        "can_post_messages": "نشر الرسائل",
        "can_edit_messages": "تعديل رسائل الآخرين (تحديث لوحة المتصدرين)",
        "can_delete_messages": "حذف الرسائل (حذف الإعلانات)",
        "can_change_info": "تغيير معلومات القناة (استرجاع الاسم والصورة)",
        "can_promote_members": "إضافة مشرفين (عزل المنقلبين و/promote)",
    }
    try:
        me = await bot.get_chat_member(S.cfg.channel, S.bot_id)
    except TelegramAPIError as e:
        return await guard.alert(bot, f"⚠️ لا أستطيع الوصول للقناة: {e}\nأضف البوت مشرفاً فيها.")
    if me.status != "administrator":
        return await guard.alert(bot, "⚠️ الظل ليس مشرفاً في القناة. الحماية متوقفة حتى تضيفه مشرفاً.")
    missing = [v for k, v in need.items() if not getattr(me, k, False)]
    if missing:
        await guard.alert(bot, "⚠️ صلاحيات ناقصة للظل في القناة:\n" + "\n".join("• " + x for x in missing))
    else:
        await guard.alert(bot, "🌑 استيقظ الظل. كل الصلاحيات جاهزة والقناة تحت الحماية.\n"
                               "نفّذ /protect لتثبيت هوية القناة، و/admins لمراجعة المشرفين.")


async def setup_profile(bot: Bot):
    """يضبط الوصف وقائمة الأوامر برمجياً (بدل اللصق في BotFather)."""
    from aiogram.types import BotCommand
    try:
        await bot.set_my_description(
            "🌑 أنا ظلّ الشرق.\n\nأراقب كل رابط، وأحصي كل من انضم، وأعرف من دعا ومن هرب.\n"
            "لا أنسى، ولا يفوتني أحد.\n\n🔗 احصل على رابطك الخاص\n👥 اجمع المنضمين\n"
            "💀 اصعد لقمة المتصدرين قبل أن يسبقك غيرك\n\nالجوائز لا تنتظر الضعفاء... اضغط START إن كنت جريئاً.")
        await bot.set_my_short_description(
            "🌑 ظلّ الشرق: أراقب المنضمين، وأحصي النقاط، وأعلن الفائزين. لا مفرّ من الترتيب.")
        await bot.set_my_commands([
            BotCommand(command="start", description="🌑 استدعِ الظل"),
            BotCommand(command="link", description="🔗 رابطك الخاص"),
            BotCommand(command="me", description="👁️ ماذا يعرف الظل عنك"),
            BotCommand(command="top", description="💀 قائمة المتصدرين"),
            BotCommand(command="help", description="📜 الأوامر"),
        ])
    except TelegramAPIError as e:
        log.warning("profile setup failed: %s", e)


async def main():
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
    S.cfg = config.load()
    S.db = DB(S.cfg.db_path)
    await S.db.connect()
    bot = Bot(S.cfg.token, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
    me = await bot.get_me()
    S.bot_id = me.id
    try:
        ch = await bot.get_chat(S.cfg.channel)
        S.channel_id, S.channel_username = ch.id, ch.username
        for a in await bot.get_chat_administrators(ch.id):
            if a.status == "creator":
                S.owner_id = a.user.id
    except TelegramAPIError as e:
        log.error("cannot access channel %s: %s", S.cfg.channel, e)
    dp = Dispatcher()
    dp.include_router(guard.router)
    dp.include_router(contest.router)
    log.info("started as @%s, channel=%s, owner=%s", me.username, S.channel_id, S.owner_id)
    if not S.cfg.admins:
        log.warning("ADMIN_IDS is empty: only the channel owner (%s) will get alerts and admin commands", S.owner_id)
    await setup_profile(bot)
    await check_rights(bot)
    task = asyncio.create_task(scheduler(bot))
    try:
        await dp.start_polling(bot, allowed_updates=dp.resolve_used_update_types())
    finally:
        task.cancel()
        await S.db.close()
        await bot.session.close()


if __name__ == "__main__":
    asyncio.run(main())
