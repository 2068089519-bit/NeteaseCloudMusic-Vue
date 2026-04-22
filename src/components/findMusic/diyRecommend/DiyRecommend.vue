<template>

    <el-container style="margin-top: 25px;margin-bottom: 45px;">
        <el-header height="300px;">
            <!--轮播图-->
            <el-carousel type="card" height="300px;">

                <el-carousel-item v-for="(item,index) in bannerInfo" :key="index">
                    <el-image @click="changeUrl(item.targetId)" :src="item.imageUrl" fit="contain"
                              style="height: 300px;"></el-image>
                    <el-tag :type="item.typeTitle === '独家' ? 'danger' : 'primary'" effect="dark"
                            style="position: absolute; top:85%;left: 90%;border-radius: 14px">
                        {{item.typeTitle}}
                    </el-tag>
                </el-carousel-item>

            </el-carousel>

        </el-header>

        <el-main>
            <!--推荐歌单的模块渲染-->
            <el-row style="border-bottom: 2px solid rgb(230,230,230)">
                <p style="margin-bottom: 10px;font-size: 22px;">推荐歌单</p>
            </el-row>
            <el-row :gutter="10">

                <el-col :span="4" v-for="(item,index) in musicList" style="margin-top: 20px;position:relative;"
                        :key="index">

                    <!--播放量-->
                    <div style="background: rgba(128,128,128,0.2);color: white;
                                    width: 96%;position:absolute;z-index: 10;">
                        <div style="float:right;">
                            <i class="el-icon-headset" style="margin-right: 5px;"></i>
                            {{item.playCount >= 10000 ? (item.playCount/10000).toFixed(0)+'万' : item.playCount}}
                        </div>

                    </div>

                    <div>
                        <el-image :src="item.coverImgUrl" @click="toSongListPage(item.id)"
                                  style="box-shadow: 0 0 2px 2px gray;border-radius: 10px;cursor: pointer">
                        </el-image>
                    </div>


                    <h1 @click="toSongListPage(item.id)" style="cursor:pointer;">{{item.name}}</h1>

                </el-col>

            </el-row>


            <!--独家放送的模块渲染-->
            <el-row style="border-bottom: 2px solid rgb(230,230,230)">
                <p style="margin-bottom: 10px;font-size: 22px;">独家放送</p>
            </el-row>

            <el-row :gutter="40" style="margin-top: 25px;">
                <el-col :span="8" v-for="item in privateList" :key="item.id">
                    <i class="el-icon-video-play"
                       style="color: rgba(255,255,255,0.4);font-size: 45px;position: absolute;top: 10px;z-index: 10"></i>
                    <el-image @click="toVideoPage(item.id)" :src="item.sPicUrl"
                              style="box-shadow: 0 0 2px 2px gray;border-radius: 5px;cursor:pointer;"></el-image>
                    <h1 @click="toVideoPage(item.id)" style="cursor: pointer">{{item.name}}</h1>
                </el-col>
            </el-row>


            <!--最新音乐的模块渲染-->
            <el-row style="border-bottom: 2px solid rgb(230,230,230)">
                <p style="margin-bottom: 10px;font-size: 22px;">最新音乐</p>
            </el-row>

            <!--快捷入口区域-->
            <el-row style="margin-top: 25px;margin-bottom: 25px;">
                <el-col :span="24">
                    <div class="quick-entry">
                        <div class="entry-item" @click="toRecommendSongs">
                            <div class="entry-icon daily-recommend">
                                <i class="el-icon-date"></i>
                            </div>
                            <span class="entry-text">每日推荐</span>
                        </div>
                        <div class="entry-item" @click="toMusicRank">
                            <div class="entry-icon rank">
                                <i class="el-icon-trophy"></i>
                            </div>
                            <span class="entry-text">排行榜</span>
                        </div>
                        <div class="entry-item" @click="toMusicListPage">
                            <div class="entry-icon playlist">
                                <i class="el-icon-collection"></i>
                            </div>
                            <span class="entry-text">歌单</span>
                        </div>
                        <div class="entry-item" @click="toSingerList">
                            <div class="entry-icon singer">
                                <i class="el-icon-user"></i>
                            </div>
                            <span class="entry-text">歌手</span>
                        </div>
                        <div class="entry-item" @click="toVideoPage">
                            <div class="entry-icon video">
                                <i class="el-icon-video-camera"></i>
                            </div>
                            <span class="entry-text">视频</span>
                        </div>
                    </div>
                </el-col>
            </el-row>

            <!--最新音乐-->
            <el-row style="margin-top: 25px;">
                <!--加载状态-->
                <el-col :span="24" v-if="newMusicLoading">
                    <el-row type="flex" justify="center">
                        <i class="el-icon-loading" style="font-size: 30px;color: #c62f2f;"></i>
                    </el-row>
                </el-col>
                <!--空状态-->
                <el-col :span="24" v-else-if="newMusicList.length === 0 && !newMusicLoading">
                    <el-row type="flex" justify="center" style="color: #909399;">
                        <span>暂无最新音乐数据</span>
                    </el-row>
                </el-col>
                <!--左侧-->
                <el-col :span="12" v-else>
                    <el-table :data="newMusicList.slice(0,5)" stripe @row-dblclick="dblclickPlayMusic"
                              :show-header="false">
                        <el-table-column type="index">
                            <template scope="scope">
                                {{'0'+(scope.$index+1).toString()}}
                            </template>
                        </el-table-column>
                        <el-table-column>
                            <template scope="scope">

                                <i class="el-icon-video-play" @click="changeUrl(scope.row.id)"
                                   style="position: absolute;font-size: 25px;top: 35px;left:35px;z-index: 10;cursor:pointer;"></i>

                                <el-image :src="getPicUrl(scope.row)" @click="changeUrl(scope.row.id)"
                                          style="width: 75px;height: 75px;cursor:pointer;"></el-image>
                                <span style="position: absolute;top: 25px;font-size: 15px;font-weight: 500">
                                    {{scope.row.name}}
                                </span>
                                <span @click="toSingerPage(scope.row)"
                                      style="cursor:pointer;position: absolute;bottom: 25px;font-size: 12px;font-weight: 500">
                                    {{getArtistName(scope.row)}}
                                </span>
                            </template>
                        </el-table-column>
                    </el-table>
                </el-col>

                <!--右侧-->
                <el-col :span="12" v-else>
                    <el-table :data="newMusicList.slice(5)" @row-dblclick="dblclickPlayMusic" stripe
                              :show-header="false">
                        <el-table-column type="index">
                            <template scope="scope">
                                {{scope.$index >= 4 ? scope.$index+6 : '0'+(scope.$index+6).toString()}}
                            </template>
                        </el-table-column>
                        <el-table-column>
                            <template scope="scope">
                                <el-image :src="getPicUrl(scope.row)" @click="changeUrl(scope.row.id)"
                                          style="width: 75px;height: 75px;cursor:pointer;"></el-image>
                                <i class="el-icon-video-play" @click="changeUrl(scope.row.id)"
                                   style="position: absolute;font-size: 25px;top: 35px;left:35px;z-index: 10;cursor:pointer;"></i>

                                <span style="position: absolute;top: 25px;font-size: 15px;font-weight: 500">
                                    {{scope.row.name}}
                                </span>

                                <span @click="toSingerPage(scope.row)"
                                      style="cursor:pointer;position: absolute;bottom: 25px;font-size: 12px;font-weight: 500">
                                    {{getArtistName(scope.row)}}
                                </span>
                            </template>
                        </el-table-column>
                    </el-table>
                </el-col>
            </el-row>

            <!--推荐MV模块-->
            <el-row style="margin-top: 40px;border-bottom: 2px solid rgb(230,230,230)">
                <p style="margin-bottom: 10px;font-size: 22px;">推荐MV</p>
            </el-row>
            <el-row :gutter="20" style="margin-top: 25px;">
                <el-col :span="6" v-for="(item,index) in mvList" style="margin-top: 20px;" :key="index">
                    <div class="mv-card" @click="toMvDetailPage(item.id)">
                        <div class="mv-cover">
                            <el-image :src="item.cover" fit="cover" class="mv-cover-img">
                                <div slot="placeholder" class="image-slot">
                                    <i class="el-icon-picture"></i>
                                </div>
                            </el-image>
                            <div class="mv-play-overlay">
                                <i class="el-icon-video-play" style="font-size: 36px;color: white;"></i>
                            </div>
                            <div class="mv-stats">
                                <span class="mv-stat-item">
                                    <i class="el-icon-view"></i>
                                    {{formatPlayCount(item.playCount)}}
                                </span>
                            </div>
                        </div>
                        <div class="mv-info">
                            <h3 class="mv-title">{{item.name}}</h3>
                            <p class="mv-artist">{{item.artistName}}</p>
                        </div>
                    </div>
                </el-col>
            </el-row>

        </el-main>
    </el-container>
</template>

<script>
    export default {
        data() {
            return {
                //轮播图数据列表
                bannerInfo: [],
                //需要播放的音乐地址
                musicUrl: '',
                //当前音乐的详情对象
                music: {},
                //推荐歌单的数据
                musicList: [],
                //独家放送的信息
                privateList: [],
                //最新音乐的推送列表
                newMusicList: [],
                //最新音乐加载状态
                newMusicLoading: true,
                //推荐MV列表
                mvList: [],
                //MV加载状态
                mvLoading: true

            }
        },
        props: {},
        created() {
            //获取轮播图数据
            this.getBannerInfo();
            //获取推荐歌单数据
            this.getMusicList();
            //获取独家放送的数据
            this.getPrivateList()
            //获取最新音乐的推送信息
            this.getNewMusicList()
            //获取推荐MV
            this.getMvList()
        },
        methods: {
            //获取轮播图数据
            getBannerInfo() {
                this.$http.get('banner').then(res => {
                    if (res.status !== 200) this.$message.error('轮播图数据获取失败')
                    this.bannerInfo = res.data.banners
                })
            },
            //点击banner想父组件传递切换对应的音乐,和专辑封面
            // https://autumnfish.cn/song/detail?ids=1471057078
            changeUrl(musicId) {
                if (musicId === null) return
                this.getMusicUrl(musicId)
                this.getMusicDetail(musicId)

                //防止url未获得提交信息到父组件
                if (this.musicUrl !== '') {
                    this.$emit('setParentMusicUrl', this.musicUrl, this.music)
                }
            },
            //根据id获取音乐url
            getMusicUrl(musicId) {
                this.$http.get('song/url', {params: {id: musicId}}).then(res => {
                    this.musicUrl = res.data.data[0].url
                })
            },
            //根据id获取音乐详情
            getMusicDetail(musicId) {
                this.$http.get('song/detail', {params: {ids: musicId}}).then(res => {
                    this.music = res.data.songs[0]
                })
            },
            //获取歌单数据
            getMusicList() {
                //随机取出精品歌单,避免数据是流动的
                this.$http.get('/top/playlist', {
                    params: {
                        offset: (Math.random() * 1297).toFixed(0) - 12,
                        limit: 12
                    }
                }).then(res => {
                    this.musicList = res.data.playlists;
                })
            },
            //点击歌单跳转界面
            toSongListPage(id) {
                this.$router.push('/songlist/' + id)
            },
            //获取独家放送数据
            getPrivateList() {
                this.$http.get('/personalized/privatecontent').then(res => {
                    this.privateList = res.data.result
                })
            },
            //点击独家放松的图片跳转mv页面
            toVideoPage(mvId) {
                this.$router.push('toVideoPage/' + mvId);
            },
            //推荐最新音乐
            getNewMusicList() {
                this.newMusicLoading = true
                this.$http.get('personalized/newsong').then(res => {
                    this.newMusicList = res.data.result || []
                    this.newMusicLoading = false
                }).catch(err => {
                    console.error('获取最新音乐失败:', err)
                    this.newMusicLoading = false
                    this.newMusicList = []
                })
            },
            //获取歌曲封面URL
            getPicUrl(row) {
                if (row.album && row.album.picUrl) {
                    return row.album.picUrl
                }
                if (row.picUrl) {
                    return row.picUrl
                }
                if (row.song && row.song.album && row.song.album.picUrl) {
                    return row.song.album.picUrl
                }
                return ''
            },
            //获取歌手名称
            getArtistName(row) {
                if (row.artists && row.artists.length > 0) {
                    return row.artists[0].name
                }
                if (row.ar && row.ar.length > 0) {
                    return row.ar[0].name
                }
                if (row.song && row.song.artists && row.song.artists.length > 0) {
                    return row.song.artists[0].name
                }
                if (row.song && row.song.ar && row.song.ar.length > 0) {
                    return row.song.ar[0].name
                }
                return '未知歌手'
            },
            //获取歌手ID
            getArtistId(row) {
                if (row.artists && row.artists.length > 0) {
                    return row.artists[0].id
                }
                if (row.ar && row.ar.length > 0) {
                    return row.ar[0].id
                }
                if (row.song && row.song.artists && row.song.artists.length > 0) {
                    return row.song.artists[0].id
                }
                if (row.song && row.song.ar && row.song.ar.length > 0) {
                    return row.song.ar[0].id
                }
                return null
            },
            //双击播放音乐
            dblclickPlayMusic(row) {
                this.changeUrl(row.id)
            },
            //点击歌手名跳转歌手详细页面
            toSingerPage(row) {
                const artistId = this.getArtistId(row)
                if (artistId) {
                    this.$router.push('/singer/' + artistId)
                }
            },
            //获取推荐MV列表
            getMvList() {
                this.mvLoading = true
                this.$http.get('/mv/first', {params: {limit: 8}}).then(res => {
                    this.mvList = res.data.data || []
                    this.mvLoading = false
                }).catch(err => {
                    console.error('获取MV列表失败:', err)
                    this.mvList = []
                    this.mvLoading = false
                })
            },
            //跳转到MV详情页
            toMvDetailPage(id) {
                this.$router.push('/toVideoPage/' + id)
            },
            //格式化播放量
            formatPlayCount(playCount) {
                if (!playCount) return '0'
                if (playCount >= 10000) {
                    return (playCount / 10000).toFixed(0) + '万'
                }
                return playCount.toString()
            },
            //快捷入口跳转方法
            toRecommendSongs() {
                this.$message.info('每日推荐功能开发中...')
            },
            toMusicRank() {
                this.$router.push('/musicRank')
            },
            toMusicListPage() {
                this.$router.push('/musicListPage')
            },
            toSingerList() {
                this.$router.push('/singerList')
            },
            toVideoPage() {
                this.$router.push('/video')
            }
        }
    }
</script>

<style lang="less" scoped>

    [class*=el-col-] {
        display: inline-block;
        float: none;
    }

    h1 {
        font-weight: 500;
    }

    // 快捷入口样式
    .quick-entry {
        display: flex;
        justify-content: flex-start;
        gap: 30px;
        padding: 20px 0;
    }

    .entry-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
            transform: translateY(-5px);
        }

        &:hover .entry-icon {
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
        }
    }

    .entry-icon {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 10px;
        transition: all 0.3s ease;

        i {
            font-size: 28px;
            color: white;
        }
    }

    .daily-recommend {
        background: linear-gradient(135deg, #ff6b6b, #ff8e8e);
    }

    .rank {
        background: linear-gradient(135deg, #feca57, #ffd93d);
    }

    .playlist {
        background: linear-gradient(135deg, #54a0ff, #74b9ff);
    }

    .singer {
        background: linear-gradient(135deg, #5f27cd, #9b59b6);
    }

    .video {
        background: linear-gradient(135deg, #00d2d3, #48dbfb);
    }

    .entry-text {
        font-size: 14px;
        color: #303133;
        font-weight: 500;
    }

    // MV卡片样式
    .mv-card {
        cursor: pointer;
        border-radius: 12px;
        overflow: hidden;
        background: white;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
        transition: all 0.3s ease;

        &:hover {
            transform: translateY(-8px);
            box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
        }
    }

    .mv-cover {
        position: relative;
        width: 100%;
        padding-top: 56.25%;
        overflow: hidden;
    }

    .mv-cover-img {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
    }

    .image-slot {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 100%;
        height: 100%;
        background: #f5f7fa;
        color: #909399;
        font-size: 30px;
    }

    .mv-play-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.3);
        display: flex;
        justify-content: center;
        align-items: center;
        opacity: 0;
        transition: opacity 0.3s ease;

        .mv-card:hover & {
            opacity: 1;
        }
    }

    .mv-stats {
        position: absolute;
        bottom: 8px;
        right: 8px;
    }

    .mv-stat-item {
        background: rgba(0, 0, 0, 0.6);
        color: white;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 12px;
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .mv-info {
        padding: 12px;
    }

    .mv-title {
        font-size: 14px;
        font-weight: 500;
        color: #303133;
        margin: 0 0 5px 0;
        line-height: 1.5;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }

    .mv-artist {
        font-size: 12px;
        color: #909399;
        margin: 0;
    }
</style>
