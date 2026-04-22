<template>
    <el-container style="height: 100%">

        <!--头部区域-->
        <el-header>
            <img src="imgs/logo.png" alt="" class="logo">
            <span>魔音灌耳</span>

            <!--头部搜索区域-->
            <el-input placeholder="搜索单曲,歌手,视频,歌单" v-model="searchData" size="mini" suffix-icon="el-icon-search">
                <el-button slot="suffix" class="searchBtn" size="mini" @click="toSearchPage"></el-button>
            </el-input>

            <!--右侧登录区域-->
            <div class="rightContainer" style="display: flex">
                <img v-if="currentUserInfo === null" src="imgs/userIcon.png" class="userIcon">
                <img v-else :src="currentUserInfo.avatarUrl" class="userIcon">

                <span v-if="currentUserInfo === null" style="cursor:pointer;" @click="handleLogin">
                    未登录
                </span>

                <span v-else>
                    {{currentUserInfo.nickname}}
                </span>
                <el-button type="danger" @click="logout" v-if="currentUserInfo !== null" size="mini"
                           style="height: 50%;margin-top: 10px;margin-left: 5px;">
                    退出
                </el-button>
            </div>

        </el-header>

        <!--主体区域-->
        <el-container>
            <!--侧边栏-->
            <el-aside width="210px">

                <el-menu default-active="/findMusic" :router="true">
                    <el-menu-item-group>
                        <template slot="title">推荐</template>
                        <el-menu-item index="/findMusic">发现音乐</el-menu-item>
                        <el-menu-item index="/video">视频</el-menu-item>
                    </el-menu-item-group>

                    <el-menu-item-group>
                        <template slot="title">我的音乐</template>
                        <el-menu-item index="/cloudMusic">我的音乐云盘</el-menu-item>
                    </el-menu-item-group>

                    <el-menu-item-group>
                        <template slot="title">创建的歌单</template>
                        <el-menu-item :index="'/songlist/'+item.id" @click="changePlaylistId(item.id)"
                                      v-for="item in currentUserPlayList"
                                      v-if="!item.subscribed">{{item.name}}
                        </el-menu-item>
                    </el-menu-item-group>

                    <el-menu-item-group>
                        <template slot="title">收藏的歌单</template>
                        <el-menu-item :index="'/songlist/'+item.id" @click="changePlaylistId(item.id)"
                                      v-for="item in currentUserPlayList"
                                      v-if="item.subscribed">{{item.name}}
                        </el-menu-item>
                    </el-menu-item-group>

                </el-menu>

            </el-aside>

            <el-container>
                <el-main>
                    <!--
                        setMusicUrl:设置当前需要播放的url连接,子路由(DiyRecommend.vue)的banner调用传递url
                        setSongListInfo:设置当前歌单信息,子路由(MusicListTable.vue)的点击事件传递歌单信息
                        musicDuration给子组件传递值  子组件prop接收
                        curId给子组件传值
                    -->
                    <router-view ref="child" @setMusicUrl="setMusicUrl" :musicDuration="musicDuration"
                                 @refreshPrivatePlaylist="getUserPrivatePlayList"
                                 :isPlay="isPlay" :curId="curId" @setSongListInfo="setSongListInfo"></router-view>
                </el-main>
            </el-container>
        </el-container>

        <el-footer style="position:fixed;bottom: 0;width:100%;z-index: 100" height="150px;">

            <!--底部播放信息显示-->
            <el-row style="width: 209px;background-color: white">
                <el-col :span="8">
                    <!--点击左下角角标 跳转歌曲详情界面-->
                    <img :src="music.al.picUrl || 'imgs/logo.png'" alt="" @click="toMusicDetailPage"
                         style="width: 60px;height: 63px;cursor:pointer;border-radius: 5px;">
                </el-col>
                <el-col :span="16">
                    <p style="height: 8px;font-size: 10px;">{{music.name}}</p>
                    <br>
                    <span style="color: gray;font-size: 10px;">{{music.ar[0].name}}</span>
                </el-col>
            </el-row>


            <el-row style="margin-top: 10px;border-top: 1px solid rgb(230,230,230);background-color: white">
                <el-col :span="2.5">
                    <img src="imgs/prev.png" @click="changePrevMusic" alt=""
                         style="border-radius: 100%;cursor: pointer;">

                    <img v-if="isPlay" src="imgs/pauseMusic.png" alt="" @click="playMusic"
                         style="border-radius: 100%;cursor: pointer;margin-left: 25px;width: 40px;height: 40px;">

                    <img v-else src="imgs/playMusic.png" alt="" @click="playMusic"
                         style="border-radius: 100%;cursor: pointer;margin-left: 25px;width: 40px;height: 40px;">

                    <img src="imgs/next.png" alt="" @click="changeNextMusic"
                         style="border-radius: 100%;cursor: pointer;margin-left: 25px;">
                </el-col>
                <el-col :span="15" :offset="1">

                    <!--秒数通过 过滤器处理成看得懂的样式-->
                    <span style="position:absolute;top: 9px;">{{this.musicDuration | timeFormat}}</span>

                    <!--音乐播放进度条-->
                    <el-slider v-model="musicDuration" :max="totalDuration" @change="musicDurationChange"
                               :show-tooltip="false"></el-slider>

                    <span style="position:absolute;left: 71%;bottom: 25%">{{totalDuration | timeFormat}}</span>
                </el-col>

                <el-col :span="5">
                    <!--音量控制-->
                    <img src="imgs/laba.png" v-if="musicVolume!==0" alt="" @click="silence" class="laba">

                    <img src="imgs/shutUp.png" v-else alt="" @click="silence" class="laba">

                    <!--显示歌词按钮-->
                    <span class="lyric-btn" @click="showLyricPanel" style="position: absolute;top: 10px;right: 18%;cursor:pointer;font-size: 14px;color: #606266;padding: 2px 8px;border-radius: 4px;transition: all 0.3s;">
                        歌词
                    </span>

                    <img src="imgs/songList.png" alt="" @click="showRightPlayList"
                         style="position: absolute;top: 10px;right: 9%;cursor:pointer;">

                    <el-slider v-model="musicVolume" :show-tooltip="false" style="width: 40%"
                               @change="musicVolumeChange">
                    </el-slider>

                </el-col>
            </el-row>

            <audio :src="musicUrl" autoplay class="playMusicAudio"></audio>
        </el-footer>

        <!--歌单列表的右下角弹窗显示-->
        <el-dialog :modal="false" :show-close="false"
                   title="播放列表"
                   :visible.sync="showRightPlayListDialog"
                   width="30%"
                   center>
            <el-table :data="currentMusicListInfo" ref="playTable" highlight-current-row border stripe
                      style="cursor: context-menu;" @row-dblclick="playRightMusicList">

                <el-table-column label="#" type="index">
                    <template scope="scope">
                        <img v-if="curId === scope.row.id" src="imgs/isPlay.png" alt="">
                        <p v-else>{{scope.$index+1}}</p>
                    </template>
                </el-table-column>

                <el-table-column v-if="false" label="id" prop="id"></el-table-column>

                <el-table-column label="音乐标题" prop="name"></el-table-column>

                <el-table-column label="歌手" prop="ar[0].name"></el-table-column>

                <el-table-column label="专辑名" prop="al.name"></el-table-column>

                <el-table-column label="时长" prop="dt" width="80px;"></el-table-column>

            </el-table>


        </el-dialog>

        <!--歌词显示面板-->
        <el-dialog :modal="true" :show-close="true"
                   title="歌词"
                   :visible.sync="showLyricDialog"
                   width="600px"
                   center
                   :close-on-click-modal="true">
            <div class="lyric-container">
                <div class="song-info">
                    <img :src="music.al.picUrl || 'imgs/logo.png'" alt="" class="song-cover">
                    <div class="song-details">
                        <h3 class="song-name">{{music.name || '暂无歌曲'}}</h3>
                        <p class="song-artist">{{music.ar && music.ar.length > 0 ? music.ar[0].name : '未知歌手'}}</p>
                    </div>
                </div>
                <div class="lyric-scroll" ref="lyricScroll">
                    <ul ref="lyricList" :style="{marginTop: lyricMarginTop + 'px'}">
                        <li v-for="(item, i) in lrcObject"
                            :key="i"
                            :class="{active: lyricIndex === i}"
                            class="lyric-line">
                            {{item.c}}
                        </li>
                    </ul>
                </div>
            </div>
        </el-dialog>

        <!--登录界面的弹出-->
        <el-dialog
                :visible.sync="loginDialogVisible"
                width="30%" @close="handleLoginDialogClosed">
            <div>
                <h3 style="text-align: center;margin-bottom: 20px;color: #c62f2f;">用户登录</h3>
                <el-form :model="loginInfo" :rules="loginInfoRules" ref="loginInfoRuleForm" style="margin-top: 25px;">

                    <el-form-item prop="phone">
                        <el-input style="display: block;margin:0 auto;width: 60%" prefix-icon="el-icon-user"
                                  v-model="loginInfo.phone" placeholder="请输入手机号/用户名"></el-input>

                    </el-form-item>

                    <el-form-item prop="password">
                        <el-input style="display: block;margin:0 auto;width: 60%" show-password
                                  prefix-icon="el-icon-lock" v-model="loginInfo.password" type="password"
                                  placeholder="请输入密码"></el-input>
                    </el-form-item>
                </el-form>
                <el-button @click="loginMusic" type="danger"
                           style="background-color: red;width: 60%;display: block;margin: 0 auto">登录
                </el-button>
                <div style="text-align: center;margin-top: 15px;">
                    <span style="color: gray;font-size: 13px;">还没有账号？</span>
                    <el-button type="text" @click="switchToRegister" style="color: #c62f2f;">立即注册</el-button>
                </div>
                <div style="text-align: center;margin-top: 10px;">
                    <span style="color: #999;font-size: 12px;">默认管理员账号: admin / 密码: admin123</span>
                </div>
            </div>

        </el-dialog>

        <!--注册界面的弹出-->
        <el-dialog
                :visible.sync="registerDialogVisible"
                width="30%" @close="handleRegisterDialogClosed">
            <div>
                <h3 style="text-align: center;margin-bottom: 20px;color: #c62f2f;">用户注册</h3>
                <el-form :model="registerInfo" :rules="registerInfoRules" ref="registerInfoRuleForm" style="margin-top: 25px;">

                    <el-form-item prop="phone">
                        <el-input style="display: block;margin:0 auto;width: 60%" prefix-icon="el-icon-user"
                                  v-model="registerInfo.phone" placeholder="请输入手机号/用户名"></el-input>
                    </el-form-item>

                    <el-form-item prop="nickname">
                        <el-input style="display: block;margin:0 auto;width: 60%" prefix-icon="el-icon-user-solid"
                                  v-model="registerInfo.nickname" placeholder="请输入昵称"></el-input>
                    </el-form-item>

                    <el-form-item prop="password">
                        <el-input style="display: block;margin:0 auto;width: 60%" show-password
                                  prefix-icon="el-icon-lock" v-model="registerInfo.password" type="password"
                                  placeholder="请输入密码"></el-input>
                    </el-form-item>

                    <el-form-item prop="confirmPassword">
                        <el-input style="display: block;margin:0 auto;width: 60%" show-password
                                  prefix-icon="el-icon-lock" v-model="registerInfo.confirmPassword" type="password"
                                  placeholder="请确认密码"></el-input>
                    </el-form-item>
                </el-form>
                <el-button @click="registerUser" type="danger"
                           style="background-color: red;width: 60%;display: block;margin: 0 auto">注册
                </el-button>
                <div style="text-align: center;margin-top: 15px;">
                    <span style="color: gray;font-size: 13px;">已有账号？</span>
                    <el-button type="text" @click="switchToLogin" style="color: #c62f2f;">立即登录</el-button>
                </div>
            </div>

        </el-dialog>
    </el-container>

</template>

<script>
import SearchPage from "./findMusic/search/SearchPage";
import { initUsers, login, register, logout as logoutService } from '../utils/userService';

    export default {
        data() {
            const validatePass = (rule, value, callback) => {
                if (value === '') {
                    callback(new Error('请输入密码'));
                } else {
                    if (this.registerInfo.confirmPassword !== '') {
                        this.$refs.registerInfoRuleForm.validateField('confirmPassword');
                    }
                    callback();
                }
            };

            const validatePass2 = (rule, value, callback) => {
                if (value === '') {
                    callback(new Error('请再次输入密码'));
                } else if (value !== this.registerInfo.password) {
                    callback(new Error('两次输入密码不一致!'));
                } else {
                    callback();
                }
            };

            return {
                //播放音乐的链接
                musicUrl: '',
                //当前音乐详情对象
                music: {
                    name,
                    al: {
                        picUrl: ''
                    },
                    ar: [
                        {
                            name: ''
                        }
                    ]
                },
                //当前音乐的进度条
                musicDuration: 0,
                //当前音乐的id
                curId: 0,
                //总进度条
                totalDuration: 0,
                //音乐的音量
                musicVolume: 20,
                //默认是否在播放
                isPlay: false,
                //播放列表
                playListInfo: window.localStorage.getItem('playList') === null ? [] : window.localStorage.getItem('playList').split(','),
                //当前播放的歌单的所有歌曲的url和其他信息
                currentMusicListInfo: [],
                //当前播放的歌单的id
                songListInfo: [],
                // 展示右边的歌单对话框
                showRightPlayListDialog: false,
                //展示登录的对话框
                loginDialogVisible: false,
                //登录的信息
                loginInfo: {
                    phone: '',
                    password: ''
                },
                //登录的校验规则
                loginInfoRules: {
                    phone: [
                        {required: true, message: ' ', trigger: 'blur'}
                    ],
                    password: [
                        {required: true, message: ' ', trigger: 'blur'}
                    ]
                },
                //展示注册的对话框
                registerDialogVisible: false,
                //注册的信息
                registerInfo: {
                    phone: '',
                    nickname: '',
                    password: '',
                    confirmPassword: ''
                },
                //注册的校验规则
                registerInfoRules: {
                    phone: [
                        { required: true, message: '请输入手机号/用户名', trigger: 'blur' },
                        { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
                    ],
                    nickname: [
                        { required: true, message: '请输入昵称', trigger: 'blur' },
                        { min: 1, max: 20, message: '长度在 1 到 20 个字符', trigger: 'blur' }
                    ],
                    password: [
                        { required: true, message: '请输入密码', trigger: 'blur' },
                        { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' },
                        { validator: validatePass, trigger: 'blur' }
                    ],
                    confirmPassword: [
                        { required: true, message: '请确认密码', trigger: 'blur' },
                        { validator: validatePass2, trigger: 'blur' }
                    ]
                },
                //当前用户的用户信息
                currentUserInfo: window.localStorage.getItem('currentUserInfo') === 'null' ? null : JSON.parse(window.localStorage.getItem('currentUserInfo')),
                //当前用户的歌单
                currentUserPlayList: [],
                //搜索条件
                searchData: '前前前世',
                //歌词相关
                showLyricDialog: false,
                currentLyric: '',
                lrcObject: [],
                lyricIndex: 0,
                lyricMarginTop: 0
            }
        },
        watch: {
            //监听组件中的当前音乐id的变化 放入localstorage中供给各个组件使用
            curId(newVal) {
                // window.localStorage.setItem('curPlayMusicId',newVal);
                //使用定义好的方法设置新的localstorage中的值 main.js中定义
                this.resetSetItem('curPlayMusicId', newVal);
                //当音乐id变化时，重新获取歌词
                if (this.showLyricDialog) {
                    this.getMusicLrc();
                }
            },
            //监听音乐播放进度，更新歌词高亮和滚动
            musicDuration(newVal) {
                if (!this.showLyricDialog || this.lrcObject.length === 0) return;
                
                //更新歌词高亮索引
                this.updateLyricIndex();
                
                //计算歌词滚动位置
                if (this.lyricIndex > 3) {
                    this.lyricMarginTop = (this.lyricIndex - 3) * -35;
                } else {
                    this.lyricMarginTop = 0;
                }
            }
        },
        created() {
            //初始化用户数据（创建默认管理员账户）
            initUsers();
            //用户已登录
            if (this.currentUserInfo !== null) {
                this.getUserPrivatePlayList()
            }
            //监听子组件触发的登录对话框事件
            this.$root.$on('openLoginDialog', () => {
                this.loginDialogVisible = true;
            });
        },
        methods: {
            //设置当前播放url
            setMusicUrl(mUrl, detail) {
                //设置关于音乐的链接和歌曲信息
                this.musicUrl = mUrl
                this.music = detail
                this.curId = detail.id
                //将当前轮播图传来的歌曲id放入歌单中
                this.playListInfo.push(detail.id)

                this.setAudioTagsInfo()
            },
            //设置audio的各种信息
            setAudioTagsInfo() {
                let audio = this.$('.playMusicAudio')[0]

                //监听audio的timeUpdate事件
                audio.addEventListener("timeupdate", () => {
                    //获取歌曲的总长度 example: 257s
                    this.totalDuration = audio.duration
                    //获取歌曲时间
                    this.musicDuration = audio.currentTime

                    //当前歌曲播放完毕自动播放下一首
                    if (audio.currentTime >= audio.duration) {
                        this.changeNextMusic()
                    }
                });
                //更新音乐播放状态
                this.isPlay = true
            },
            //音乐进度条值变化的方法
            musicDurationChange() {
                if (this.totalDuration === 0) return
                let audio = this.$('.playMusicAudio')[0]
                audio.currentTime = this.musicDuration
            },
            //音量变化
            musicVolumeChange() {
                this.volumeChange(this.musicVolume / 100)
            },
            //改变音量的函数
            volumeChange(sum) {
                let audio = this.$('.playMusicAudio')[0]
                audio.volume = sum
            },
            //静音和改变图标
            silence() {
                if (this.musicVolume !== 0) {
                    this.volumeChange(0)
                    this.musicVolume = 0
                } else {
                    this.volumeChange(0.2)
                    this.musicVolume = 20
                }

            },
            //控制暂停播放
            playMusic() {
                var audio = this.$('.playMusicAudio')[0]
                if (this.musicUrl !== '') {
                    if (!audio.paused) {
                        audio.pause()
                    } else {
                        audio.play()
                    }
                    this.isPlay = !this.isPlay
                }
            },
            //接受子路由传递过来的歌单信息
            async setSongListInfo(songList, curId) {
                this.playListInfo = songList
                //将当前歌单信息放入localStorage
                window.localStorage.setItem('playList', songList)

                //设置当前歌单点击需要播放的音乐链接
                const res = await this.$http.get('song/url', {params: {id: curId}})

                if (res.data.data[0].url === null) {
                    this.$message.info('当前歌曲暂不可用,已为您自动跳过')
                    this.curId = curId
                    this.changeNextMusic()
                } else {
                    this.musicUrl = res.data.data[0].url
                    //设置当前歌单的详细信息
                    this.$http.get('song/detail', {params: {ids: curId}}).then(res => {
                        this.music = res.data.songs[0]
                    })
                    //设置当前播放音乐的id
                    this.curId = curId
                    //设置audio的各种信息
                    this.setAudioTagsInfo()
                }
            },
            //根据id获取音乐详情
            getMusicDetail(musicId) {
                this.$http.get('song/detail', {params: {ids: musicId}}).then(res => {
                    this.music = res.data.songs[0]
                })
            },
            //根据id获取音乐url
            getMusicUrl(musicId) {
                this.$http.get('song/url', {params: {id: musicId}}).then(res => {
                    this.musicUrl = res.data.data[0].url
                })
            },
            //切换下一首歌
            changeNextMusic() {
                const nextOne = this.playListInfo[this.playListInfo.findIndex(target => {
                    return target === this.curId
                }) + 1];
                this.setSongListInfo(this.playListInfo, nextOne)
            },
            //切换上一首歌
            changePrevMusic() {
                const prevOne = this.playListInfo[this.playListInfo.findIndex(target => {
                    return target === this.curId
                }) - 1];
                this.setSongListInfo(this.playListInfo, prevOne)
            },
            //点击右下角图标展示右侧的歌单信息
            showRightPlayList() {
                this.showRightPlayListDialog = true
                //处理歌单所有歌曲信息的查询(根据id)
                this.$http.get('song/detail', {params: {ids: window.localStorage.getItem('playList')}}).then(res => {
                    this.currentMusicListInfo = res.data.songs
                    //处理时长数据
                    this.currentMusicListInfo.forEach(item => {
                        const dt = new Date(item.dt)
                        const mm = (dt.getMinutes() + '').padStart(2, '0')
                        const ss = (dt.getSeconds() + '').padStart(2, '0')

                        item.dt = mm + ':' + ss
                    })
                })
            },
            //表单的双击事件
            playRightMusicList(row) {
                //右下角点击事件生效  播放该音乐
                this.setSongListInfo(this.playListInfo, row.id)
            },
            //跳转音乐播放详情界面
            toMusicDetailPage() {
                this.$router.push('/musicDetail/' + this.curId);
            },
            //点击未登录按钮
            handleLogin() {
                this.loginDialogVisible = true
            },
            //切换到注册界面
            switchToRegister() {
                this.loginDialogVisible = false;
                this.registerDialogVisible = true;
            },
            //切换到登录界面
            switchToLogin() {
                this.registerDialogVisible = false;
                this.loginDialogVisible = true;
            },
            //点击登录
            loginMusic() {
                this.$refs.loginInfoRuleForm.validate(valid => {
                    if (!valid) return this.$message.error('请填写正确的信息');
                    
                    const result = login(this.loginInfo.phone, this.loginInfo.password);
                    if (result.success) {
                        //保存cookie的信息
                        window.localStorage.setItem('musicCookie', result.cookie);
                        //保存用户信息,退出时删除
                        window.localStorage.setItem('currentUserInfo', JSON.stringify(result.user));
                        //放入用户的信息
                        this.currentUserInfo = result.user;

                        this.getUserPrivatePlayList();

                        //隐藏弹窗
                        this.loginDialogVisible = false;
                        
                        this.$message.success('登录成功！欢迎回来，' + result.user.nickname);
                    } else {
                        this.$message.error(result.message);
                    }
                })
            },
            //点击注册
            registerUser() {
                this.$refs.registerInfoRuleForm.validate(valid => {
                    if (!valid) return;
                    
                    const result = register(
                        this.registerInfo.phone,
                        this.registerInfo.password,
                        this.registerInfo.nickname
                    );
                    
                    if (result.success) {
                        this.$message.success('注册成功！请使用新账号登录');
                        this.handleRegisterDialogClosed();
                        this.switchToLogin();
                    } else {
                        this.$message.error(result.message);
                    }
                })
            },
            //查询用户私人歌单
            getUserPrivatePlayList() {
                if (this.currentUserInfo && this.currentUserInfo.userId) {
                    this.$http.get('user/playlist', {params: {uid: this.currentUserInfo.userId}}).then(r => {
                        this.currentUserPlayList = r.data.playlist
                    }).catch(err => {
                        console.log('获取用户歌单失败，可能是模拟用户');
                        this.currentUserPlayList = [];
                    });
                }
            },
            //重设登录框的表单信息
            handleLoginDialogClosed() {
                this.$refs.loginInfoRuleForm.resetFields();
            },
            //重设注册框的表单信息
            handleRegisterDialogClosed() {
                if (this.$refs.registerInfoRuleForm) {
                    this.$refs.registerInfoRuleForm.resetFields();
                }
            },
            //退出登录
            logout() {
                logoutService();
                //当前用户信息设置为null
                this.currentUserInfo = null
                //存储用户信息的localstorage设置为null
                window.localStorage.setItem('currentUserInfo', null)
                //查询出来的用户私人歌单设置为空
                this.currentUserPlayList = []
                this.$message.success('已退出登录');
            },
            //点击切换当前用户歌单的歌单id
            changePlaylistId(playListId) {
                //让歌单页面可以识别到歌单切换
                //使用自定义的设置我们的localstorage 以便于后面的组件可以监听
                this.resetSetItem('currentId', playListId);
            },
            //跳转搜索页面
            toSearchPage() {
                if (this.searchData.trim() !== '') {//搜索条件不为空
                    //encodeURIComponent参数转换 应对中文参数
                    this.$router.replace('/search/' + encodeURIComponent(this.searchData))
                    //调用子类的方法 实现搜索响应式
                    this.$refs.child.toSingSearchPage()
                }
            },
            //显示歌词面板
            showLyricPanel() {
                if (this.curId === 0) {
                    this.$message.info('请先播放一首歌曲');
                    return;
                }
                this.showLyricDialog = true;
                this.getMusicLrc();
            },
            //获取歌词
            getMusicLrc() {
                if (this.curId === 0) return;
                this.$http.get('lyric', {params: {id: this.curId}}).then(res => {
                    if (res.data.lrc && res.data.lrc.lyric) {
                        this.currentLyric = res.data.lrc.lyric;
                        this.createLrcObj(this.currentLyric);
                    } else {
                        this.lrcObject = [{t: '0.000', c: '暂无歌词'}];
                    }
                }).catch(err => {
                    console.error('获取歌词失败:', err);
                    this.lrcObject = [{t: '0.000', c: '暂无歌词'}];
                });
            },
            //解析歌词
            createLrcObj(lrc) {
                var oLRC = {
                    ms: [] //歌词数组{t:时间,c:歌词}
                };
                if (!lrc || lrc.length === 0) {
                    this.lrcObject = [{t: '0.000', c: '暂无歌词'}];
                    return;
                }
                var lrcs = lrc.split('\n');//用回车拆分成数组
                for (var i in lrcs) {//遍历歌词数组
                    lrcs[i] = lrcs[i].replace(/(^\s*)|(\s*$)/g, ""); //去除前后空格
                    var t = lrcs[i].substring(lrcs[i].indexOf("[") + 1, lrcs[i].indexOf("]"));//取[]间的内容
                    var s = t.split(":");//分离:前后文字
                    if (isNaN(parseInt(s[0]))) { //不是数值
                        for (var i in oLRC) {
                            if (i != "ms" && i == s[0].toLowerCase()) {
                                oLRC[i] = s[1];
                            }
                        }
                    } else { //是数值
                        var arr = lrcs[i].match(/\[(\d+:.+?)\]/g);//提取时间字段，可能有多个
                        var start = 0;
                        for (var k in arr) {
                            start += arr[k].length; //计算歌词位置
                        }
                        var content = lrcs[i].substring(start);//获取歌词内容
                        for (var k in arr) {
                            var t = arr[k].substring(1, arr[k].length - 1);//取[]间的内容
                            var s = t.split(":");//分离:前后文字
                            oLRC.ms.push({//对象{t:时间,c:歌词}加入ms数组
                                t: (parseFloat(s[0]) * 60 + parseFloat(s[1])).toFixed(3),
                                c: content === '' ? '..............' : content
                            });
                        }
                    }
                }
                oLRC.ms.sort(function (a, b) {//按时间顺序排序
                    return a.t - b.t;
                });
                this.lrcObject = oLRC.ms;
                this.lyricIndex = 0;
            },
            //更新歌词高亮
            updateLyricIndex() {
                if (this.lrcObject.length === 0) return;
                for (let i = 0; i < this.lrcObject.length; i++) {
                    if (this.musicDuration <= parseFloat(this.lrcObject[i].t)) {
                        if (this.lyricIndex === i - 1) {
                            break;
                        }
                        this.lyricIndex = i - 1;
                        if (this.lyricIndex < 0) {
                            this.lyricIndex = 0;
                        }
                        break;
                    }
                }
            }
        },
        components: {
            child: SearchPage
        },

    }
</script>


<style lang="less" scoped>
    .el-header {
        background: rgb(198, 47, 47);
        height: 50px;
        display: flex;

        .logo {
            width: 25px;
            height: 25px;
            margin: 15px 10px;
            border-radius: 100px;
        }

        span {
            font-size: 20px;
            font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "微软雅黑", Arial, sans-serif;
            font-weight: 500;
            margin-top: 15px;
            color: white;
        }

        .el-input {
            width: 275px;
        }

        /deep/ .el-input__inner {
            opacity: 0.4;
            margin-top: 15px;
            margin-left: 50px;
            width: 225px;
            height: 25px;
            border-radius: 12px;
        }

        .searchBtn {
            opacity: 0;
            position: absolute;
            float: right;
            width: 1px;
            height: 24px;
            left: -3px;
            margin-top: 15px !important;
            border-radius: 60%;
        }
    }

    .rightContainer {
        margin-left: auto;

        span {
            font-size: 17px;
            color: white;
        }

        .userIcon {
            width: 30px;
            height: 30px;
            border-radius: 60%;
            margin-top: 13px;
            margin-right: 10px;
        }
    }

    /deep/ .el-menu-item-group__title {
        padding-left: 5px !important;
        margin-top: 7px;
    }

    .el-menu-item {
        height: 45px;
        line-height: 3.45em;
    }

    .el-menu-item.is-active {
        color: black;
        border-left: 2px solid red !important;
    }

    .el-menu {
        height: 92%;
    }

    .el-card.is-always-shadow, .el-card.is-hover-shadow:focus, .el-card.is-hover-shadow:hover {
        box-shadow: 0 0 0 0;

    }

    /deep/ .el-card__body {
        padding: 0 !important;
    }

    /deep/ .el-slider__button {
        border: 2px solid rgb(198, 47, 47) !important;
    }

    /deep/ .el-slider__button {
        width: 10px !important;
        height: 10px !important;
    }

    /deep/ .el-slider__bar {
        background-color: rgb(198, 47, 47);
    }

    .el-slider {
        width: 80%;
        margin: 0 auto;
    }

    .laba {
        position: absolute;
        top: 6px;
        right: 20%;
        cursor: pointer
    }

    .el-footer {
        padding: 0;
    }

    /deep/ .el-dialog--center {
        text-align: end;
        float: right;
    }

    /deep/ .el-dialog__title {
        float: left;
    }

    // 歌词面板样式
    .lyric-container {
        max-height: 500px;
        overflow: hidden;
    }

    .song-info {
        display: flex;
        align-items: center;
        margin-bottom: 20px;
        padding-bottom: 20px;
        border-bottom: 1px solid #e8e8e8;
    }

    .song-cover {
        width: 80px;
        height: 80px;
        border-radius: 8px;
        margin-right: 15px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .song-details {
        flex: 1;
    }

    .song-name {
        font-size: 18px;
        font-weight: 600;
        color: #303133;
        margin: 0 0 5px 0;
    }

    .song-artist {
        font-size: 14px;
        color: #909399;
        margin: 0;
    }

    .lyric-scroll {
        height: 350px;
        overflow-y: auto;
        position: relative;
    }

    .lyric-scroll ul {
        list-style: none;
        padding: 0;
        margin: 0;
        transition: margin-top 0.3s ease;
    }

    .lyric-line {
        padding: 10px 0;
        font-size: 16px;
        line-height: 1.8;
        color: #606266;
        text-align: center;
        transition: all 0.3s ease;
    }

    .lyric-line.active {
        color: #c62f2f;
        font-weight: 600;
        font-size: 18px;
        transform: scale(1.05);
    }

    // 歌词按钮悬停效果
    .lyric-btn:hover {
        background-color: #f5f7fa;
        color: #c62f2f;
    }
</style>
