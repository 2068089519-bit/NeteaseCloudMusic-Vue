<template>
    <div class="cloud-container">
        <!--页面头部-->
        <div class="cloud-header">
            <div class="header-left">
                <h2 class="page-title">我的音乐云盘</h2>
                <span class="song-count" v-if="currentMusicListInfo.length > 0">
                    共 {{currentMusicListInfo.length}} 首歌曲
                </span>
            </div>
            <div class="header-right">
                <el-input 
                    v-model="searchKeyword" 
                    placeholder="搜索歌曲" 
                    size="small" 
                    style="width: 200px;margin-right: 15px;"
                    prefix-icon="el-icon-search"
                    clearable
                    @clear="handleSearchClear"
                    @keyup.enter.native="handleSearch">
                </el-input>
                <el-button type="danger" size="small" @click="handleUpload">
                    <i class="el-icon-upload"></i> 上传音乐
                </el-button>
            </div>
        </div>

        <!--加载状态-->
        <div v-if="loading" class="loading-container">
            <div class="loading-content">
                <i class="el-icon-loading" style="font-size: 50px;color: #c62f2f;"></i>
                <p class="loading-text">加载中...</p>
            </div>
        </div>
        <!--未登录提示-->
        <div v-else-if="!isLoggedIn" class="empty-container">
            <el-card class="empty-card">
                <div slot="header">
                    <span>温馨提示</span>
                </div>
                <div class="empty-content">
                    <i class="el-icon-warning-outline" style="font-size: 64px;color: #E6A23C;"></i>
                    <p class="empty-title">需要登录后才能查看音乐云盘</p>
                    <p class="empty-desc">登录后即可享受云盘音乐服务</p>
                    <el-button type="danger" size="large" @click="handleLogin">
                        <i class="el-icon-user"></i> 立即登录
                    </el-button>
                </div>
            </el-card>
        </div>
        <!--空状态-->
        <div v-else-if="currentMusicListInfo.length === 0" class="empty-container">
            <el-card class="empty-card">
                <div class="empty-content">
                    <i class="el-icon-folder-opened" style="font-size: 64px;color: #909399;"></i>
                    <p class="empty-title">云盘暂无歌曲</p>
                    <p class="empty-desc">您可以上传音乐到云盘，随时随地享受音乐</p>
                    <el-button type="primary" size="large" @click="handleUpload">
                        <i class="el-icon-upload"></i> 上传音乐
                    </el-button>
                </div>
            </el-card>
        </div>
        <!--搜索无结果-->
        <div v-else-if="filteredMusicList.length === 0" class="empty-container">
            <el-card class="empty-card">
                <div class="empty-content">
                    <i class="el-icon-search" style="font-size: 64px;color: #909399;"></i>
                    <p class="empty-title">未找到相关歌曲</p>
                    <p class="empty-desc">请尝试其他搜索关键词</p>
                    <el-button type="primary" size="large" @click="handleSearchClear">
                        <i class="el-icon-refresh"></i> 清除搜索
                    </el-button>
                </div>
            </el-card>
        </div>
        <!--歌曲列表-->
        <div v-else class="table-container">
            <el-table 
                :data="filteredMusicList" 
                ref="playTable" 
                highlight-current-row 
                border 
                stripe
                style="width: 100%;"
                @row-dblclick="playMusicList"
                @cell-click="toSingerPage"
                :row-class-name="tableRowClassName">

                <el-table-column label="#" type="index" width="60" align="center">
                    <template scope="scope">
                        <div class="index-cell">
                            <img v-if="curId === scope.row.simpleSong.id" src="imgs/isPlay.png" alt="" class="playing-icon">
                            <span v-else>{{scope.$index+1}}</span>
                        </div>
                    </template>
                </el-table-column>

                <el-table-column label="音乐标题" min-width="200">
                    <template scope="scope">
                        <div class="song-info-cell">
                            <el-image 
                                :src="getSongCover(scope.row)" 
                                class="song-cover"
                                fit="cover">
                                <div slot="placeholder" class="cover-placeholder">
                                    <i class="el-icon-music"></i>
                                </div>
                            </el-image>
                            <div class="song-details">
                                <span class="song-name">{{scope.row.songName}}</span>
                            </div>
                        </div>
                    </template>
                </el-table-column>

                <el-table-column label="歌手" width="120" prop="simpleSong.ar[0].name">
                    <template scope="scope">
                        <span class="artist-name" @click.stop="toSingerPage(scope.row, {label: '歌手'})">
                            {{scope.row.simpleSong.ar && scope.row.simpleSong.ar.length > 0 ? scope.row.simpleSong.ar[0].name : '未知歌手'}}
                        </span>
                    </template>
                </el-table-column>

                <el-table-column label="专辑" min-width="150" prop="album">
                    <template scope="scope">
                        <span class="album-name">{{scope.row.album || '未知专辑'}}</span>
                    </template>
                </el-table-column>

                <el-table-column label="大小" width="100" align="center">
                    <template scope="scope">
                        <span class="file-size">{{formatFileSize(scope.row.fileSize)}}</span>
                    </template>
                </el-table-column>

                <el-table-column label="上传时间" width="120" align="center" prop="addTime">
                    <template scope="scope">
                        <span class="upload-time">{{scope.row.addTime}}</span>
                    </template>
                </el-table-column>

                <el-table-column label="操作" width="120" align="center">
                    <template scope="scope">
                        <div class="action-btns">
                            <el-tooltip content="播放" placement="top">
                                <el-button 
                                    type="text" 
                                    size="small" 
                                    icon="el-icon-video-play"
                                    class="action-btn"
                                    @click.stop="playMusicList(scope.row)">
                                </el-button>
                            </el-tooltip>
                            <el-tooltip content="下载" placement="top">
                                <el-button 
                                    type="text" 
                                    size="small" 
                                    icon="el-icon-download"
                                    class="action-btn"
                                    @click.stop="downloadSong(scope.row)">
                                </el-button>
                            </el-tooltip>
                            <el-tooltip content="删除" placement="top">
                                <el-button 
                                    type="text" 
                                    size="small" 
                                    icon="el-icon-delete"
                                    class="action-btn delete-btn"
                                    @click.stop="deleteSong(scope.row)">
                                </el-button>
                            </el-tooltip>
                        </div>
                    </template>
                </el-table-column>

            </el-table>
        </div>
    </div>
</template>

<script>
    export default {
        name: "CloudMusic",
        data() {
            return {
                //当前音乐的对象
                currentMusicListInfo: [],
                //过滤后的音乐列表
                filteredMusicList: [],
                //父组件当前播放的音乐的id
                curId: parseInt(window.localStorage.getItem('curPlayMusicId')),
                //歌单的歌曲id合集
                songListInfo: [],
                //加载状态
                loading: true,
                //是否已登录
                isLoggedIn: false,
                //搜索关键词
                searchKeyword: ''
            }
        },
        watch: {
            //监听搜索关键词变化，实时过滤
            searchKeyword(newVal) {
                if (newVal.trim() === '') {
                    this.filteredMusicList = this.currentMusicListInfo;
                } else {
                    this.filteredMusicList = this.currentMusicListFilter(newVal);
                }
            }
        },
        created() {
            //检查登录状态
            this.checkLoginStatus()
            //获取音乐云盘的数据
            this.getCloudData()
            //注册监听的事件 在main.js中定义了
            window.addEventListener('setItem', () => {
                this.curId = parseInt(localStorage.getItem('curPlayMusicId'))
            })
        },
        methods: {
            //检查登录状态
            checkLoginStatus() {
                const userInfo = window.localStorage.getItem('currentUserInfo')
                this.isLoggedIn = userInfo !== null && userInfo !== 'null'
            },
            //打开登录弹窗
            handleLogin() {
                this.$root.$emit('openLoginDialog')
            },
            //获取云盘数据
            getCloudData() {
                this.checkLoginStatus()
                if (!this.isLoggedIn) {
                    this.loading = false
                    this.currentMusicListInfo = []
                    this.filteredMusicList = []
                    return
                }

                this.loading = true
                this.$http.get('/user/cloud', {params: {limit: 1000}}).then(res => {
                    this.currentMusicListInfo = res.data.data || []
                    //处理时间
                    this.currentMusicListInfo.forEach(item => {
                        const dt = new Date(item.addTime)

                        const y = dt.getFullYear()
                        const m = (dt.getMonth()+ 1 +'').padStart(2,'0')
                        const d = (dt.getDate() + '').padStart(2,'0')


                        item.addTime = `${y}-${m}-${d}`
                    })
                    //设置过滤后的列表
                    this.filteredMusicList = this.currentMusicListInfo
                    //设置歌单所有歌曲的id信息
                    this.setSongListInfo()
                    this.loading = false
                }).catch(err => {
                    console.error('获取云盘数据失败:', err)
                    this.currentMusicListInfo = []
                    this.filteredMusicList = []
                    this.loading = false
                })
            },
            //过滤音乐列表
            currentMusicListFilter(keyword) {
                if (!keyword || keyword.trim() === '') {
                    return this.currentMusicListInfo;
                }
                const lowerKeyword = keyword.toLowerCase();
                return this.currentMusicListInfo.filter(item => {
                    // 搜索歌曲名
                    if (item.songName && item.songName.toLowerCase().includes(lowerKeyword)) {
                        return true;
                    }
                    // 搜索歌手
                    if (item.simpleSong && item.simpleSong.ar && item.simpleSong.ar.length > 0) {
                        if (item.simpleSong.ar[0].name && item.simpleSong.ar[0].name.toLowerCase().includes(lowerKeyword)) {
                            return true;
                        }
                    }
                    // 搜索专辑
                    if (item.album && item.album.toLowerCase().includes(lowerKeyword)) {
                        return true;
                    }
                    return false;
                });
            },
            //处理搜索
            handleSearch() {
                // 搜索逻辑已经在watch中处理
            },
            //清除搜索
            handleSearchClear() {
                this.searchKeyword = '';
            },
            //双击歌曲添加数据进去,并循环播放(向父组件传递参数)
            playMusicList(row) {
                this.$emit('setSongListInfo', this.songListInfo, row.simpleSong.id)
            },
            //设置歌单所有歌曲的id
            setSongListInfo() {
                this.songListInfo = []
                this.currentMusicListInfo.forEach(item => {
                    this.songListInfo.push(item.simpleSong.id)
                })
            },
            //点击歌手名跳转歌手详细页面
            toSingerPage(row, column, cell) {
                if (column.label === "歌手"){//点击的是歌手那一列 进入歌手详情页
                    if (row.simpleSong && row.simpleSong.ar && row.simpleSong.ar.length > 0) {
                        this.$router.push('/singer/'+row.simpleSong.ar[0].id)
                    }
                }
            },
            //表格行类名
            tableRowClassName({row, rowIndex}) {
                if (this.curId === row.simpleSong.id) {
                    return 'playing-row';
                }
                return '';
            },
            //获取歌曲封面
            getSongCover(row) {
                if (row.simpleSong && row.simpleSong.al && row.simpleSong.al.picUrl) {
                    return row.simpleSong.al.picUrl + '?param=100y100';
                }
                return '';
            },
            //格式化文件大小
            formatFileSize(size) {
                if (!size) return '0 B';
                const units = ['B', 'KB', 'MB', 'GB'];
                let index = 0;
                let fileSize = size;
                while (fileSize >= 1024 && index < units.length - 1) {
                    fileSize /= 1024;
                    index++;
                }
                return fileSize.toFixed(2) + ' ' + units[index];
            },
            //上传音乐
            handleUpload() {
                this.$message.info('上传功能开发中...');
            },
            //下载歌曲
            downloadSong(row) {
                this.$message.info('下载功能开发中...');
            },
            //删除歌曲
            deleteSong(row) {
                this.$confirm('确定要删除这首歌曲吗？', '提示', {
                    confirmButtonText: '确定',
                    cancelButtonText: '取消',
                    type: 'warning'
                }).then(() => {
                    this.$message.info('删除功能开发中...');
                }).catch(() => {
                    // 用户取消删除
                });
            }
        }
    }
</script>

<style lang="less" scoped>
.cloud-container {
    padding: 20px;
    min-height: calc(100vh - 200px);
}

// 页面头部
.cloud-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 15px;
    border-bottom: 2px solid #e8e8e8;
}

.header-left {
    display: flex;
    align-items: center;
    gap: 15px;
}

.page-title {
    font-size: 24px;
    font-weight: 600;
    color: #303133;
    margin: 0;
}

.song-count {
    font-size: 14px;
    color: #909399;
}

.header-right {
    display: flex;
    align-items: center;
}

// 加载状态
.loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
}

.loading-content {
    text-align: center;
}

.loading-text {
    margin-top: 20px;
    font-size: 16px;
    color: #909399;
}

// 空状态
.empty-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
}

.empty-card {
    width: 500px;
    text-align: center;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.empty-content {
    padding: 40px 20px;
}

.empty-title {
    margin-top: 20px;
    font-size: 18px;
    font-weight: 500;
    color: #303133;
}

.empty-desc {
    margin-top: 10px;
    font-size: 14px;
    color: #909399;
}

// 表格容器
.table-container {
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
    padding: 15px;
}

// 表格样式
/deep/ .el-table {
    .el-table__header {
        th {
            background-color: #f8f9fa;
            color: #606266;
            font-weight: 600;
        }
    }

    .playing-row {
        background-color: #fef0f0;
        
        &:hover > td {
            background-color: #fde2e2 !important;
        }
    }
}

// 索引单元格
.index-cell {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
}

.playing-icon {
    width: 16px;
    height: 16px;
}

// 歌曲信息单元格
.song-info-cell {
    display: flex;
    align-items: center;
    gap: 12px;
}

.song-cover {
    width: 50px;
    height: 50px;
    border-radius: 6px;
    overflow: hidden;
}

.cover-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f7fa;
    color: #909399;
    font-size: 20px;
}

.song-details {
    flex: 1;
    overflow: hidden;
}

.song-name {
    font-size: 14px;
    font-weight: 500;
    color: #303133;
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

// 歌手和专辑名称
.artist-name {
    color: #606266;
    cursor: pointer;
    transition: color 0.3s ease;

    &:hover {
        color: #c62f2f;
    }
}

.album-name {
    color: #606266;
}

// 文件大小和上传时间
.file-size, .upload-time {
    color: #909399;
    font-size: 13px;
}

// 操作按钮
.action-btns {
    display: flex;
    justify-content: center;
    gap: 5px;
}

.action-btn {
    padding: 4px 8px;
    font-size: 14px;
    color: #606266;
    transition: color 0.3s ease;

    &:hover {
        color: #c62f2f;
    }
}

.delete-btn:hover {
    color: #f56c6c !important;
}

// 输入框和按钮样式
/deep/ .el-input__inner {
    border-radius: 20px;
}

/deep/ .el-button--danger {
    background: linear-gradient(135deg, #c62f2f, #ff6b6b);
    border: none;
    border-radius: 20px;

    &:hover {
        background: linear-gradient(135deg, #b02a2a, #ff5252);
    }
}

/deep/ .el-button--primary {
    border-radius: 20px;
}
</style>
