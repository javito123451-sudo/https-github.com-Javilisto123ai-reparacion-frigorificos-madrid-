-- Logros y tienda iniciales (todo con monedas virtuales; nada de pagos reales)
INSERT INTO achievements(code,title,description,badge,reward_coins) VALUES
 ('first_take','Primera toma','Guarda tu primera grabación','🎙️',10),
 ('first_post','Debut','Publica tu primera interpretación','🌟',20),
 ('first_entry','Competidor','Participa en tu primera competición','⚔️',25),
 ('score_80','Afinado','Consigue 80+ puntos de afinación','🎯',40),
 ('score_95','Oído perfecto','Consigue 95+ puntos de afinación','💎',100),
 ('followers_5','Promesa','Llega a 5 seguidores','🔥',50),
 ('level_5','Veterano','Alcanza el nivel 5','🏆',75);
INSERT INTO shop_items(code,name,kind,price_coins,premium_only,params) VALUES
 ('fx_robot_gold','Robot Dorado','vocal_effect',150,false,'{"retuneMs":0,"humanize":0,"formantSemitones":1}'),
 ('fx_deep_trap','Trap Profundo','vocal_effect',200,false,'{"retuneMs":8,"humanize":0.1,"formantSemitones":-3}'),
 ('fx_cathedral','Catedral','vocal_effect',250,false,'{"reverb":{"room":1,"mix":0.45}}'),
 ('fx_chipmunk','Ardilla','vocal_effect',120,false,'{"retuneMs":15,"formantSemitones":6}'),
 ('fx_diamond','Diamante (Premium)','vocal_effect',0,true,'{"retuneMs":20,"humanize":0.5,"formantSemitones":0.5,"reverb":{"room":0.7,"mix":0.25}}'),
 ('theme_neon_pink','Tema Rosa Neón','theme',100,false,'{}');
